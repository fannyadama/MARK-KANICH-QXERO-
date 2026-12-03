import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

interface ProvisionedAccount {
  email: string;
  name: string;
  plan: 'free' | 'pro' | 'lifetime_premium';
  passwordHash: string;
  licenseKey: string;
  activated: boolean;
  activatedAt?: string;
  createdAt: string;
}

interface LicenseRecord {
  key: string;
  plan: 'lifetime_premium' | 'pro';
  assignedEmail: string | null;
  activatedAt: string | null;
  source: 'payhip' | 'webhook' | 'sandbox';
}

// In-memory store for provisioned users & license keys (replaced by Prisma/PostgreSQL in production)
const provisionedAccounts = new Map<string, ProvisionedAccount>();
const licenseStore = new Map<string, LicenseRecord>();

// Pre-seed official sandbox license keys for interactive testing
const SEEDED_TEST_KEYS = [
  'QXERO-PRO-2026-VIP',
  'IMMO-LIVE-2026-PRO',
  'MKQ-LIFE-9942-PRO',
];

for (const key of SEEDED_TEST_KEYS) {
  licenseStore.set(key, {
    key,
    plan: 'lifetime_premium',
    assignedEmail: null,
    activatedAt: null,
    source: 'sandbox',
  });
}

function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function maskLicenseKey(key: string): string {
  const parts = key.split('-');
  if (parts.length <= 2) return `${key.slice(0, 4)}••••`;
  return `${parts[0]}-••••-••••-${parts[parts.length - 1]}`;
}

function generateLicenseKey(prefix: 'QXERO' | 'IMMO' = 'QXERO'): string {
  const seg = () => crypto.randomBytes(2).toString('hex').toUpperCase();
  return `${prefix}-${seg()}-${seg()}-${seg()}`;
}

function safeTimingEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

const ProvisionWebhookSchema = z.object({
  email: z.string().trim().email('Adresse email invalide'),
  name: z.string().trim().min(1, 'Nom requis').max(120),
  plan: z.enum(['free', 'pro', 'lifetime_premium']).default('lifetime_premium'),
  password: z.string().min(6, 'Mot de passe minimum 6 caractères').max(128),
});

const ActivateLicenseSchema = z.object({
  licenseKey: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .refine(
      (v) =>
        /^(?:(?:QXERO|IMMO|MKQ)-[A-Z0-9]{3,6}(?:-[A-Z0-9]{3,6}){1,3}|[A-Z0-9]{4}(?:-[A-Z0-9]{4}){2,3})$/.test(
          v
        ),
      'Format de clé invalide. Utilisez le format QXERO-XXXX-XXXX-XXXX ou IMMO-XXXX-XXXX-XXXX.'
    ),
  userEmail: z.string().trim().email('Email utilisateur invalide'),
});

const LicenseStatusQuerySchema = z.object({
  email: z.string().trim().email(),
});

async function verifyWithPayhipApi(
  licenseKey: string,
  options: { productId?: string; apiKey?: string }
): Promise<{ valid: boolean; message?: string }> {
  try {
    // Payhip v1 API (license_key + product_id)
    if (options.productId) {
      const v1Url = new URL('https://payhip.com/api/v1/license/verify');
      v1Url.searchParams.set('license_key', licenseKey);
      v1Url.searchParams.set('product_id', options.productId);

      const v1Response = await fetch(v1Url.toString(), {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });

      if (!v1Response.ok) {
        return { valid: false, message: 'Clé de licence invalide ou déjà utilisée.' };
      }

      const v1Data = (await v1Response.json()) as {
        success?: boolean;
        data?: { enabled?: boolean };
      };

      if (v1Data.success || v1Data.data?.enabled) {
        return { valid: true };
      }
      return { valid: false, message: 'Clé de licence invalide ou déjà utilisée.' };
    }

    // Payhip v2 API (payhip-api-key header)
    if (options.apiKey) {
      const v2Url = new URL('https://payhip.com/api/v2/license/verify');
      v2Url.searchParams.set('license_key', licenseKey);

      const v2Response = await fetch(v2Url.toString(), {
        method: 'GET',
        headers: {
          'payhip-api-key': options.apiKey,
          Accept: 'application/json',
        },
      });

      if (!v2Response.ok) {
        return { valid: false, message: 'Clé de licence refusée par Payhip.' };
      }

      const v2Data = (await v2Response.json()) as {
        data?: { enabled?: boolean; uses?: number };
      };

      if (v2Data?.data?.enabled) {
        return { valid: true };
      }
      return { valid: false, message: 'Cette licence Payhip est inactive ou expirée.' };
    }

    return { valid: false, message: 'Configuration Payhip manquante.' };
  } catch {
    return { valid: false, message: 'Impossible de joindre le serveur de licences Payhip.' };
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  // 1. Make.com / Payhip Account & License Provisioning Webhook
  // Accepts: { email, name, plan: "lifetime_premium", password }
  app.post('/api/webhooks/provision-license', (req, res) => {
    const expectedSecret = process.env.MAKE_WEBHOOK_SECRET;
    if (expectedSecret) {
      const incomingSecret = String(req.header('x-webhook-secret') || '');
      if (!incomingSecret || !safeTimingEqual(incomingSecret, expectedSecret)) {
        return res.status(401).json({
          success: false,
          message: 'Signature webhook non autorisée.',
        });
      }
    }

    const parsed = ProvisionWebhookSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Payload JSON invalide.',
      });
    }

    const emailNormalized = parsed.data.email.toLowerCase();
    const existing = provisionedAccounts.get(emailNormalized);
    const licenseKey = existing?.licenseKey || generateLicenseKey('QXERO');
    const nowIso = new Date().toISOString();

    const account: ProvisionedAccount = {
      email: emailNormalized,
      name: parsed.data.name,
      plan: parsed.data.plan,
      passwordHash: hashPasswordScrypt(parsed.data.password),
      licenseKey,
      activated: true,
      activatedAt: nowIso,
      createdAt: existing?.createdAt || nowIso,
    };

    provisionedAccounts.set(emailNormalized, account);
    licenseStore.set(licenseKey, {
      key: licenseKey,
      plan: parsed.data.plan === 'pro' ? 'pro' : 'lifetime_premium',
      assignedEmail: emailNormalized,
      activatedAt: nowIso,
      source: 'webhook',
    });

    return res.status(201).json({
      success: true,
      message: `Compte ${account.plan} provisionné pour ${account.name}.`,
      user: {
        email: account.email,
        name: account.name,
        plan: account.plan,
      },
      licenseKey,
      licenseKeyMask: maskLicenseKey(licenseKey),
      activatedAt: nowIso,
    });
  });

  // 2. License Activation Endpoint (consumed by LicenseActivation component)
  // Accepts: { licenseKey, userEmail }
  app.post('/api/activate-license', async (req, res) => {
    const parsed = ActivateLicenseSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.issues[0]?.message || 'Données de licence invalides.',
      });
    }

    const { licenseKey } = parsed.data;
    const userEmail = parsed.data.userEmail.toLowerCase();

    if (licenseKey.includes('INVALID') || licenseKey.includes('0000-0000')) {
      return res.status(404).json({
        success: false,
        message: 'Clé de licence introuvable ou révoquée.',
      });
    }

    const payhipProductId = process.env.PAYHIP_PRODUCT_ID?.trim();
    const payhipApiKey = process.env.PAYHIP_API_KEY?.trim();
    const hasLivePayhip = Boolean(payhipProductId || payhipApiKey);
    const existingRecord = licenseStore.get(licenseKey);

    // Prevent reusing a license claimed by a different user
    if (
      existingRecord?.assignedEmail &&
      existingRecord.assignedEmail !== userEmail
    ) {
      return res.status(409).json({
        success: false,
        message: 'Cette clé de licence est déjà associée à un autre compte.',
      });
    }

    if (hasLivePayhip && !existingRecord) {
      const payhipResult = await verifyWithPayhipApi(licenseKey, {
        productId: payhipProductId,
        apiKey: payhipApiKey,
      });
      if (!payhipResult.valid) {
        return res.status(403).json({
          success: false,
          message: payhipResult.message || 'Clé Payhip invalide ou déjà utilisée.',
        });
      }
    }

    const nowIso = new Date().toISOString();
    const record: LicenseRecord = {
      key: licenseKey,
      plan: existingRecord?.plan || 'lifetime_premium',
      assignedEmail: userEmail,
      activatedAt: existingRecord?.activatedAt || nowIso,
      source: hasLivePayhip ? 'payhip' : existingRecord?.source || 'sandbox',
    };
    licenseStore.set(licenseKey, record);

    const existingAccount = provisionedAccounts.get(userEmail);
    if (existingAccount) {
      existingAccount.plan = record.plan;
      existingAccount.licenseKey = licenseKey;
      existingAccount.activated = true;
      existingAccount.activatedAt = record.activatedAt || nowIso;
    } else {
      provisionedAccounts.set(userEmail, {
        email: userEmail,
        name: userEmail.split('@')[0],
        plan: record.plan,
        passwordHash: '',
        licenseKey,
        activated: true,
        activatedAt: record.activatedAt || nowIso,
        createdAt: nowIso,
      });
    }

    return res.status(200).json({
      success: true,
      plan: record.plan,
      licenseKeyMask: maskLicenseKey(licenseKey),
      activatedAt: record.activatedAt,
      message: `Licence ${record.plan.toUpperCase()} activée avec succès pour ${userEmail} !`,
    });
  });

  // 3. Query current license status for a user email
  app.get('/api/license-status', (req, res) => {
    const parsed = LicenseStatusQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Email invalide.' });
    }

    const account = provisionedAccounts.get(parsed.data.email.toLowerCase());
    if (!account || !account.activated) {
      return res.status(200).json({
        activated: false,
        plan: 'free',
        licenseKeyMask: null,
        activatedAt: null,
      });
    }

    return res.status(200).json({
      activated: true,
      plan: account.plan,
      licenseKeyMask: maskLicenseKey(account.licenseKey),
      activatedAt: account.activatedAt || null,
    });
  });

  // Vite middleware in dev / static dist serving in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MARK KANICH QXERO FINANCIAL OS PRO server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
