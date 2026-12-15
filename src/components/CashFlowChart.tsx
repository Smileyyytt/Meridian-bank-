import { useMemo, useState } from 'react';
import { Transaction } from '../types/banking';
import { formatCompactCurrency, formatCurrency } from '../utils/formatters';

interface CashFlowChartProps {
  transactions: Transaction[];
}

interface MonthDatum {
  key: string;
  label: string;
  inflow: number;
  outflow: number;
}

const HISTORICAL_MONTHS: MonthDatum[] = [
  { key: '2026-07', label: 'Jul', inflow: 24250, outflow: 6420 },
  { key: '2026-08', label: 'Aug', inflow: 24410, outflow: 7180 },
  { key: '2026-09', label: 'Sep', inflow: 24680, outflow: 5940 },
  { key: '2026-10', label: 'Oct', inflow: 24500, outflow: 6120 },
];

export function CashFlowChart({ transactions }: CashFlowChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const data = useMemo<MonthDatum[]>(() => {
    const novStats = { inflow: 0, outflow: 0 };
    const decStats = { inflow: 0, outflow: 0 };

    for (const tx of transactions) {
      if (tx.category === 'Transfer') continue;
      if (tx.date.startsWith('2026-11')) {
        if (tx.type === 'credit') novStats.inflow += tx.amount;
        else novStats.outflow += tx.amount;
      } else if (tx.date.startsWith('2026-12')) {
        if (tx.type === 'credit') decStats.inflow += tx.amount;
        else decStats.outflow += tx.amount;
      }
    }

    const novCombined: MonthDatum = {
      key: '2026-11',
      label: 'Nov',
      inflow: Math.max(24600, novStats.inflow + 24600),
      outflow: Math.max(5800, novStats.outflow + 5635),
    };

    const decCombined: MonthDatum = {
      key: '2026-12',
      label: 'Dec',
      inflow: decStats.inflow,
      outflow: decStats.outflow,
    };

    return [...HISTORICAL_MONTHS, novCombined, decCombined];
  }, [transactions]);

  const maxVal = useMemo(() => {
    const peak = Math.max(...data.flatMap((d) => [d.inflow, d.outflow]), 24000);
    return Math.ceil(peak / 5000) * 5000;
  }, [data]);

  const activeDatum = hoveredIndex !== null ? data[hoveredIndex] : data[data.length - 1];
  const chartHeight = 190;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800/80">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Six-Month Cash Flow
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
            {activeDatum.label} 2026 · Inflow {formatCurrency(activeDatum.inflow)} · Outflow{' '}
            {formatCurrency(activeDatum.outflow)}
          </p>
        </div>

        <div className="flex items-center gap-5 text-xs text-slate-600 dark:text-slate-300">
          <span className="flex items-center gap-2 whitespace-nowrap">
            <span className="w-2.5 h-2.5 rounded-xs bg-slate-900 dark:bg-slate-100 inline-block" />
            Inflow
          </span>
          <span className="flex items-center gap-2 whitespace-nowrap">
            <span className="w-2.5 h-2.5 rounded-xs bg-teal-700 dark:bg-teal-400 inline-block" />
            Outflow
          </span>
        </div>
      </div>

      <div className="pt-6">
        <div className="relative flex gap-3">
          <div
            className="hidden sm:flex flex-col justify-between text-right text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500 pr-2 select-none"
            style={{ height: `${chartHeight}px` }}
          >
            <span>{formatCompactCurrency(maxVal)}</span>
            <span>{formatCompactCurrency(maxVal * 0.5)}</span>
            <span>$0</span>
          </div>

          <div className="flex-1 relative">
            <div
              className="absolute inset-x-0 top-0 flex flex-col justify-between pointer-events-none"
              style={{ height: `${chartHeight}px` }}
            >
              <div className="border-t border-dashed border-slate-200 dark:border-slate-800 w-full" />
              <div className="border-t border-dashed border-slate-200 dark:border-slate-800 w-full" />
              <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
            </div>

            <div
              className="relative grid grid-cols-6 gap-2 sm:gap-4 items-end"
              style={{ height: `${chartHeight}px` }}
            >
              {data.map((item, idx) => {
                const inflowPct = Math.max(4, (item.inflow / maxVal) * 100);
                const outflowPct = Math.max(4, (item.outflow / maxVal) * 100);
                const isSelected = hoveredIndex === idx;

                return (
                  <button
                    key={item.key}
                    type="button"
                    onMouseEnter={() => setHoveredIndex(idx)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    onFocus={() => setHoveredIndex(idx)}
                    onBlur={() => setHoveredIndex(null)}
                    aria-label={`${item.label} 2026 cash flow: Inflow ${formatCurrency(item.inflow)}, Outflow ${formatCurrency(item.outflow)}`}
                    className={`group h-full flex items-end justify-center gap-1.5 sm:gap-2 px-1 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                      isSelected ? 'bg-slate-50 dark:bg-slate-800/50' : ''
                    }`}
                  >
                    <div
                      className="w-3 sm:w-4 bg-slate-900 dark:bg-slate-100 rounded-t-xs transition-all duration-200 group-hover:opacity-90"
                      style={{ height: `${inflowPct}%` }}
                    />
                    <div
                      className="w-3 sm:w-4 bg-teal-700 dark:bg-teal-400 rounded-t-xs transition-all duration-200 group-hover:opacity-90"
                      style={{ height: `${outflowPct}%` }}
                    />
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-6 gap-2 sm:gap-4 pt-2.5">
              {data.map((item, idx) => (
                <div
                  key={item.key}
                  className={`text-center text-xs font-medium transition-colors ${
                    hoveredIndex === idx
                      ? 'text-slate-900 dark:text-slate-100'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {item.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
