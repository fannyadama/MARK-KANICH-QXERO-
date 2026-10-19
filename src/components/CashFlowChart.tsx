import React, { useState } from 'react';
import { Currency } from '../types/qxero';
import { formatCurrency, convertAmount } from '../lib/currencies';
import { TrendingUp, ArrowUpRight, ArrowDownRight, Calendar, Sparkles, Activity } from 'lucide-react';

interface CashFlowChartProps {
  currentCurrency: Currency;
}

export const CashFlowChart: React.FC<CashFlowChartProps> = ({ currentCurrency }) => {
  const [timeframe, setTimeframe] = useState<'30d' | '6m'>('30d');
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);

  // Data for 30 days
  const data30d = [
    { label: 'J-30', inflow: 1200, outflow: 400, balance: 38200 },
    { label: 'J-25', inflow: 3400, outflow: 850, balance: 40750 },
    { label: 'J-20', inflow: 800, outflow: 1200, balance: 40350 },
    { label: 'J-15', inflow: 4500, outflow: 600, balance: 44250 },
    { label: 'J-10', inflow: 2100, outflow: 950, balance: 45400 },
    { label: 'J-5', inflow: 3800, outflow: 1400, balance: 47800 },
    { label: 'Aujourd\'hui', inflow: 4200, outflow: 520, balance: 51480 },
    { label: '+10j (Est.)', inflow: 3500, outflow: 900, balance: 54080 },
  ];

  // Data for 6 months
  const data6m = [
    { label: 'Mai', inflow: 14200, outflow: 4800, balance: 28400 },
    { label: 'Juin', inflow: 18500, outflow: 5100, balance: 34800 },
    { label: 'Juil', inflow: 22400, outflow: 6400, balance: 42800 },
    { label: 'Août', inflow: 19800, outflow: 5900, balance: 46700 },
    { label: 'Sept', inflow: 26500, outflow: 7200, balance: 50400 },
    { label: 'Octobre', inflow: 28900, outflow: 6800, balance: 51480 },
    { label: 'Nov (Prév.)', inflow: 31000, outflow: 7500, balance: 56980 },
  ];

  const activeData = timeframe === '30d' ? data30d : data6m;

  // Compute SVG dimensions and paths
  const maxBalance = Math.max(...activeData.map((d) => d.balance)) * 1.1;
  const minBalance = Math.min(...activeData.map((d) => d.balance)) * 0.9;
  const width = 650;
  const height = 220;
  const padding = 35;

  const points = activeData.map((d, idx) => {
    const x = padding + (idx / (activeData.length - 1)) * (width - 2 * padding);
    const y = height - padding - ((d.balance - minBalance) / (maxBalance - minBalance)) * (height - 2 * padding);
    return { x, y, data: d };
  });

  const pathD = points.reduce((acc, curr, idx) => {
    return idx === 0 ? `M ${curr.x} ${curr.y}` : `${acc} L ${curr.x} ${curr.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

  return (
    <div className="rounded-3xl bg-zinc-900/80 border border-zinc-800 p-6 sm:p-7 shadow-2xl space-y-6">
      {/* Header and Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </span>
            <h3 className="text-lg font-bold text-white">
              Évolution & Projection de Cash-Flow
            </h3>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">
            Trésorerie historique consolidée et prévision automatique basée sur vos récurrences Stripe Connect.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-zinc-950 p-1 rounded-xl border border-zinc-800 text-xs">
            <button
              onClick={() => setTimeframe('30d')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                timeframe === '30d'
                  ? 'bg-zinc-800 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              30 Jours
            </button>
            <button
              onClick={() => setTimeframe('6m')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                timeframe === '6m'
                  ? 'bg-zinc-800 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              6 Mois
            </button>
          </div>
        </div>
      </div>

      {/* SVG Chart Rendering */}
      <div className="relative w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible select-none"
        >
          <defs>
            <linearGradient id="cashflow-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="line-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#6366F1" />
              <stop offset="50%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#34D399" />
            </linearGradient>
          </defs>

          {/* Grid horizontal guidelines */}
          {[0.25, 0.5, 0.75].map((ratio, i) => {
            const yPos = padding + ratio * (height - 2 * padding);
            return (
              <line
                key={i}
                x1={padding}
                y1={yPos}
                x2={width - padding}
                y2={yPos}
                stroke="#27272A"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
            );
          })}

          {/* Area fill */}
          <path d={areaD} fill="url(#cashflow-grad)" />

          {/* Line stroke */}
          <path
            d={pathD}
            fill="none"
            stroke="url(#line-grad)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Interactive points */}
          {points.map((pt, idx) => {
            const isHovered = hoveredPoint === idx;
            return (
              <g
                key={idx}
                onMouseEnter={() => setHoveredPoint(idx)}
                onMouseLeave={() => setHoveredPoint(null)}
                className="cursor-pointer"
              >
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 6 : 4}
                  fill="#09090B"
                  stroke="#10B981"
                  strokeWidth={isHovered ? 3 : 2}
                  className="transition-all"
                />
                {/* X labels */}
                <text
                  x={pt.x}
                  y={height - 10}
                  textAnchor="middle"
                  fill="#71717A"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {pt.data.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Hover Tooltip display */}
        {hoveredPoint !== null && (
          <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-700 shadow-xl flex items-center justify-between text-xs font-mono max-w-xs mx-auto mt-2">
            <div>
              <span className="text-zinc-500 block text-[10px]">Période :</span>
              <span className="font-bold text-white">{activeData[hoveredPoint].label}</span>
            </div>
            <div>
              <span className="text-emerald-400 block text-[10px]">Solde estimé :</span>
              <span className="font-bold text-emerald-400">
                {formatCurrency(
                  convertAmount(activeData[hoveredPoint].balance, 'EUR', currentCurrency),
                  currentCurrency
                )}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Metrics Row: Runway & Burn Rate */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-zinc-800/80 text-xs">
        <div className="p-4 rounded-2xl bg-zinc-950/60 border border-zinc-800">
          <span className="text-zinc-400 block text-[11px]">Runway disponible</span>
          <p className="text-xl font-bold text-emerald-400 font-mono mt-1">18.4 Mois</p>
          <span className="text-[10px] text-zinc-500">Basé sur le solde actuel</span>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-950/60 border border-zinc-800">
          <span className="text-zinc-400 block text-[11px]">Dépenses moyennes mensuelles</span>
          <p className="text-xl font-bold text-zinc-200 font-mono mt-1">
            {formatCurrency(convertAmount(2800, 'EUR', currentCurrency), currentCurrency)}
          </p>
          <span className="text-[10px] text-zinc-500">Burn rate opérationnel</span>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-950/60 border border-zinc-800">
          <span className="text-zinc-400 block text-[11px]">Marge Nette Consolidée</span>
          <p className="text-xl font-bold text-indigo-300 font-mono mt-1">+76.8%</p>
          <span className="text-[10px] text-emerald-400 font-medium">Flux net positif</span>
        </div>
      </div>
    </div>
  );
};
