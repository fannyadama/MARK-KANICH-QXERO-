import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  Area,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { Currency, Entity, MonthlyAnalyticsPoint } from '../types/qxero';
import { aggregateEntityAnalytics } from '../lib/analytics';
import { formatCurrency } from '../lib/currencies';
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  Receipt,
  Percent,
  Layers,
  CreditCard,
  ArrowUpRight,
  Calendar,
} from 'lucide-react';

interface RevenueGrowthDashboardProps {
  entity: Entity;
  displayCurrency: Currency;
}

interface CustomTooltipPayloadItem {
  name?: string;
  value?: number;
  dataKey?: string;
  color?: string;
  payload?: MonthlyAnalyticsPoint;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
  label?: string;
  displayCurrency: Currency;
}

const CustomRevenueTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  label,
  displayCurrency,
}) => {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  const isPositiveGrowth = point.growthRatePct >= 0;

  return (
    <div className="rounded-2xl bg-zinc-950/95 border border-zinc-700/80 p-3.5 shadow-2xl text-xs space-y-2 min-w-[210px] backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-1.5">
        <span className="font-bold text-white">{label}</span>
        <span
          className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold ${
            isPositiveGrowth
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
              : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
          }`}
        >
          {isPositiveGrowth ? '+' : ''}
          {point.growthRatePct}% MoM
        </span>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-4">
          <span className="text-zinc-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            Revenus encaissés
          </span>
          <span className="font-mono font-bold text-emerald-400">
            {formatCurrency(point.revenue, displayCurrency)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="text-zinc-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            Dépenses
          </span>
          <span className="font-mono font-semibold text-amber-300">
            {formatCurrency(point.expenses, displayCurrency)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4 pt-1 border-t border-zinc-800/80">
          <span className="text-zinc-300 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-indigo-400" />
            Flux net mensuel
          </span>
          <span className="font-mono font-bold text-indigo-300">
            {formatCurrency(point.netCashFlow, displayCurrency)}
          </span>
        </div>
      </div>

      <div className="text-[10px] text-zinc-500 font-mono pt-1">
        {point.invoiceCount} facture(s) • {point.transactionCount} transaction(s)
      </div>
    </div>
  );
};

const PROVIDER_COLORS: Record<string, string> = {
  STRIPE: '#6366f1',
  PAYSTACK: '#06b6d4',
  CINETPAY: '#f59e0b',
  MANUAL: '#10b981',
};

export const RevenueGrowthDashboard: React.FC<RevenueGrowthDashboardProps> = ({
  entity,
  displayCurrency,
}) => {
  const [monthsRange, setMonthsRange] = useState<6 | 12>(6);
  const [chartMode, setChartMode] = useState<'revenue' | 'growth'>('revenue');

  const analytics = useMemo(
    () => aggregateEntityAnalytics(entity, displayCurrency, monthsRange),
    [entity, displayCurrency, monthsRange]
  );

  const { series, byProvider, byCategory, summary } = analytics;
  const isPositiveMom = summary.momGrowthPct >= 0;

  const formatCompactAxis = (val: number): string => {
    if (Math.abs(val) >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
    if (Math.abs(val) >= 1_000) return `${(val / 1_000).toFixed(0)}k`;
    return `${val}`;
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 font-mono text-[10px] font-bold border border-indigo-500/30">
              tRPC ANALYTICS ROUTER
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-mono text-[10px] font-semibold border border-emerald-500/20">
              analytics.getMonthlyRevenueGrowth
            </span>
          </div>
          <h3 className="text-xl font-black text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-400" />
            Croissance des Revenus Mensuels &amp; Agrégation Financière
          </h3>
          <p className="text-xs text-zinc-400">
            Consolidation temps réel des factures encaissées et des transactions de{' '}
            <strong className="text-zinc-200">{entity.name}</strong> ({displayCurrency}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-zinc-950 p-1 rounded-xl border border-zinc-800 text-xs">
            <button
              type="button"
              onClick={() => setChartMode('revenue')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                chartMode === 'revenue'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Revenus &amp; Flux Net
            </button>
            <button
              type="button"
              onClick={() => setChartMode('growth')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                chartMode === 'growth'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Taux Croissance (%)
            </button>
          </div>

          <div className="flex items-center bg-zinc-950 p-1 rounded-xl border border-zinc-800 text-xs">
            {([6, 12] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMonthsRange(m)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-mono font-bold transition-all cursor-pointer ${
                  monthsRange === m
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Calendar className="w-3 h-3" />
                {m}M
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-zinc-900/80 border border-zinc-800 space-y-2 shadow-lg">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Revenu Mois Courant</span>
            <span
              className={`flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[11px] font-bold ${
                isPositiveMom
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
              }`}
            >
              {isPositiveMom ? (
                <TrendingUp className="w-3 h-3" />
              ) : (
                <TrendingDown className="w-3 h-3" />
              )}
              {isPositiveMom ? '+' : ''}
              {summary.momGrowthPct}%
            </span>
          </div>
          <div className="text-2xl font-black text-white font-mono">
            {formatCurrency(summary.latestMonthRevenue, displayCurrency)}
          </div>
          <div className="text-[11px] text-zinc-500">
            vs {formatCurrency(summary.previousMonthRevenue, displayCurrency)} le mois précédent
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-zinc-900/80 border border-zinc-800 space-y-2 shadow-lg">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>CA Cumulé ({monthsRange} mois)</span>
            <ArrowUpRight className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 font-mono">
            {formatCurrency(summary.totalRevenue, displayCurrency)}
          </div>
          <div className="text-[11px] text-zinc-500">
            Panier moyen facture : {formatCurrency(summary.averageInvoiceValue, displayCurrency)}
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-zinc-900/80 border border-zinc-800 space-y-2 shadow-lg">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Dépenses Agrégées</span>
            <Receipt className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-300 font-mono">
            {formatCurrency(summary.totalExpenses, displayCurrency)}
          </div>
          <div className="text-[11px] text-zinc-500">
            Marge opérationnelle nette :{' '}
            <strong className="text-white">{summary.netMarginPct}%</strong>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-zinc-900/80 border border-zinc-800 space-y-2 shadow-lg">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Taux d&apos;Encaissement</span>
            <Percent className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-cyan-400 font-mono">
            {summary.collectionRatePct}%
          </div>
          <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(4, summary.collectionRatePct))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Recharts Monthly Revenue Growth Chart */}
      <div className="p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800 shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-white">
              {chartMode === 'revenue'
                ? 'Évolution Mensuelle des Revenus, Dépenses & Cash Flow Net'
                : 'Courbe de Croissance Mensuelle (MoM %) & Volume Encaissé'}
            </h4>
            <p className="text-[11px] text-zinc-400">
              Survolez un mois pour inspecter les factures, dépenses et le taux de croissance MoM.
            </p>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-zinc-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Revenus
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-500/80" /> Dépenses
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-0.5 bg-indigo-400" />
              {chartMode === 'revenue' ? 'Flux Net' : 'Croissance MoM %'}
            </span>
          </div>
        </div>

        <div className="w-full h-[340px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={series} margin={{ top: 12, right: 16, left: 4, bottom: 4 }}>
              <defs>
                <linearGradient id="revenueAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis
                dataKey="label"
                stroke="#71717a"
                tick={{ fill: '#a1a1aa', fontSize: 11 }}
                axisLine={{ stroke: '#27272a' }}
                tickLine={false}
              />
              <YAxis
                yAxisId="left"
                stroke="#71717a"
                tick={{ fill: '#a1a1aa', fontSize: 11 }}
                tickFormatter={formatCompactAxis}
                axisLine={false}
                tickLine={false}
              />
              {chartMode === 'growth' && (
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="#818cf8"
                  tick={{ fill: '#818cf8', fontSize: 11 }}
                  tickFormatter={(v: number) => `${v}%`}
                  axisLine={false}
                  tickLine={false}
                />
              )}
              <Tooltip content={<CustomRevenueTooltip displayCurrency={displayCurrency} />} />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="revenue"
                name="Revenus"
                stroke="#10b981"
                strokeWidth={2.5}
                fill="url(#revenueAreaGrad)"
              />
              <Bar
                yAxisId="left"
                dataKey="expenses"
                name="Dépenses"
                fill="#f59e0b"
                fillOpacity={0.75}
                radius={[6, 6, 0, 0]}
                barSize={monthsRange === 12 ? 14 : 22}
              />
              {chartMode === 'revenue' ? (
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="netCashFlow"
                  name="Flux Net"
                  stroke="#818cf8"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#818cf8', strokeWidth: 2, stroke: '#18181b' }}
                  activeDot={{ r: 6 }}
                />
              ) : (
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="growthRatePct"
                  name="Croissance MoM %"
                  stroke="#38bdf8"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#38bdf8', strokeWidth: 2, stroke: '#18181b' }}
                  activeDot={{ r: 6 }}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Breakdown Row: Payment Providers & Expense Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Provider Volume Recharts BarChart */}
        <div className="p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-cyan-400" />
              <h4 className="text-sm font-bold text-white">
                Répartition par Processeur &amp; Compte
              </h4>
            </div>
            <span className="text-[10px] font-mono text-zinc-400">
              Stripe • Paystack • CinetPay
            </span>
          </div>

          <div className="w-full h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={byProvider}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
                <XAxis
                  type="number"
                  tickFormatter={formatCompactAxis}
                  tick={{ fill: '#a1a1aa', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={135}
                  tick={{ fill: '#e4e4e7', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload as {
                      label: string;
                      volume: number;
                      sharePct: number;
                    };
                    return (
                      <div className="rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2 text-xs shadow-xl">
                        <div className="font-bold text-white">{item.label}</div>
                        <div className="text-emerald-400 font-mono font-bold mt-0.5">
                          {formatCurrency(item.volume, displayCurrency)} ({item.sharePct}%)
                        </div>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="volume" radius={[0, 8, 8, 0]} barSize={20}>
                  {byProvider.map((entry) => (
                    <Cell
                      key={entry.provider}
                      fill={PROVIDER_COLORS[entry.provider] || '#6366f1'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expense Categories Breakdown */}
        <div className="p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              <h4 className="text-sm font-bold text-white">
                Catégories de Dépenses (Transactions IA)
              </h4>
            </div>
            <span className="text-[10px] font-mono text-zinc-400">
              {byCategory.length} catégorie(s)
            </span>
          </div>

          {byCategory.length === 0 ? (
            <div className="h-[210px] flex items-center justify-center text-xs text-zinc-500">
              Aucune dépense enregistrée sur cette entité.
            </div>
          ) : (
            <div className="space-y-3 max-h-[210px] overflow-y-auto pr-1">
              {byCategory.map((cat) => {
                const maxAmt = byCategory[0]?.amount || 1;
                const widthPct = Math.max(8, Math.round((cat.amount / maxAmt) * 100));
                return (
                  <div key={cat.category} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-200 font-medium truncate pr-3">
                        {cat.category}
                      </span>
                      <span className="font-mono font-bold text-amber-300 shrink-0">
                        {formatCurrency(cat.amount, displayCurrency)}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-zinc-950 border border-zinc-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-amber-400"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
