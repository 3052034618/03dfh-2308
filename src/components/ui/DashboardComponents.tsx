import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { ReactNode } from 'react';

interface KPICardProps {
  title: string;
  value: string | number;
  prefix?: string;
  suffix?: string;
  change?: number;
  changeLabel?: string;
  icon?: ReactNode;
  accent?: 'rose' | 'emerald' | 'amber' | 'blue' | 'violet';
  sparklineData?: number[];
  className?: string;
  valueClassName?: string;
  children?: ReactNode;
}

const accentMap: Record<NonNullable<KPICardProps['accent']>, { border: string; bg: string; text: string; iconBg: string }> = {
  rose: {
    border: 'from-rose-300 via-rose-400 to-rose-600',
    bg: 'bg-rose-50',
    text: 'text-rose-600',
    iconBg: 'bg-rose-gradient',
  },
  emerald: {
    border: 'from-emerald-300 via-emerald-400 to-emerald-600',
    bg: 'bg-emerald-50',
    text: 'text-emerald-600',
    iconBg: 'bg-gradient-to-br from-emerald-400 to-emerald-600',
  },
  amber: {
    border: 'from-amber-300 via-amber-400 to-amber-600',
    bg: 'bg-amber-50',
    text: 'text-amber-600',
    iconBg: 'bg-gradient-to-br from-amber-400 to-amber-600',
  },
  blue: {
    border: 'from-blue-300 via-blue-400 to-blue-600',
    bg: 'bg-blue-50',
    text: 'text-blue-600',
    iconBg: 'bg-gradient-to-br from-blue-400 to-blue-600',
  },
  violet: {
    border: 'from-violet-300 via-violet-400 to-violet-600',
    bg: 'bg-violet-50',
    text: 'text-violet-600',
    iconBg: 'bg-gradient-to-br from-violet-400 to-violet-600',
  },
};

export function KPICard({
  title,
  value,
  prefix = '',
  suffix = '',
  change,
  changeLabel = '环比',
  icon,
  accent = 'rose',
  sparklineData,
  className = '',
  valueClassName = '',
  children,
}: KPICardProps) {
  const accentStyle = accentMap[accent];

  let changeIcon = <Minus className="w-3.5 h-3.5" />;
  let changeClass = 'text-slate-500 bg-slate-50';
  if (change !== undefined) {
    if (change > 0.001) {
      changeIcon = <TrendingUp className="w-3.5 h-3.5" />;
      changeClass = 'text-emerald-600 bg-emerald-50';
    } else if (change < -0.001) {
      changeIcon = <TrendingDown className="w-3.5 h-3.5" />;
      changeClass = 'text-red-600 bg-red-50';
    }
  }

  return (
    <div className={`card relative overflow-hidden p-0 ${className}`}>
      <div className={`h-1 w-full bg-gradient-to-r ${accentStyle.border}`} />
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            {icon && (
              <div className={`w-10 h-10 rounded-xl ${accentStyle.iconBg} shadow-lg flex items-center justify-center text-white`}>
                {icon}
              </div>
            )}
            <span className="text-sm text-slate-500 font-medium">{title}</span>
          </div>
          {change !== undefined && (
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${changeClass}`}>
              {changeIcon}
              {change >= 0 ? '+' : ''}{(change * 100).toFixed(1)}%
              <span className="opacity-60 ml-0.5">{changeLabel}</span>
            </span>
          )}
        </div>

        <div className="flex items-end justify-between">
          <div>
            <span className={`font-data text-3xl font-semibold text-slate-800 tracking-tight leading-none ${valueClassName}`}>
              {prefix}
              {typeof value === 'number' ? value.toLocaleString() : value}
              {suffix}
            </span>
          </div>
          {sparklineData && sparklineData.length > 1 && (
            <div className="h-10 w-28">
              <Sparkline data={sparklineData} accent={accent} />
            </div>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}

function Sparkline({ data, accent = 'rose' }: { data: number[]; accent?: KPICardProps['accent'] }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const w = 112;
  const h = 40;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * (h - 6) - 3;
    return `${x},${y}`;
  });
  const color = accent === 'rose' ? '#C98B8F' : accent === 'emerald' ? '#10B981' : accent === 'amber' ? '#F59E0B' : accent === 'blue' ? '#3B82F6' : '#8B5CF6';
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-full overflow-visible">
      <defs>
        <linearGradient id={`spark-${accent}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon
        fill={`url(#spark-${accent})`}
        points={`0,${h} ${points.join(' ')} ${w},${h}`}
      />
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points.join(' ')}
      />
    </svg>
  );
}

export function PageHeader({
  title,
  description,
  rightContent,
}: {
  title: string;
  description?: string;
  rightContent?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between mb-6 opacity-0 animate-fade-in-up stagger-1">
      <div>
        <h2 className="font-title text-2xl leading-tight">{title}</h2>
        {description && <p className="text-sm text-slate-500 mt-1.5">{description}</p>}
      </div>
      {rightContent && <div className="flex items-center gap-3">{rightContent}</div>}
    </div>
  );
}

export function SectionCard({
  title,
  subtitle,
  right,
  children,
  className = '',
  bodyClassName = '',
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <div className={`card p-0 overflow-hidden ${className}`}>
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 className="font-serif font-semibold text-slate-800 text-base">{title}</h3>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
        {right}
      </div>
      <div className={`p-6 ${bodyClassName}`}>{children}</div>
    </div>
  );
}

export function DataTable({
  columns,
  data,
  rowClassName,
}: {
  columns: { key: string; header: string; render?: (row: any, i: number) => ReactNode; className?: string; align?: 'left' | 'right' | 'center' }[];
  data: any[];
  rowClassName?: (row: any, i: number) => string;
}) {
  return (
    <div className="overflow-x-auto -mx-6 -mb-6 px-6 pb-6">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap text-${col.align ?? 'left'} ${col.className ?? ''}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {data.map((row, i) => (
            <tr
              key={row.id || row.riskId || i}
              className={`transition-colors hover:bg-slate-50/60 ${rowClassName?.(row, i) ?? ''}`}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-4 py-3.5 whitespace-nowrap text-${col.align ?? 'left'} ${col.className ?? ''}`}
                >
                  {col.render ? col.render(row, i) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ProgressBar({
  value,
  max = 100,
  color = 'rose',
  label,
  showLabel = true,
  height = 8,
}: {
  value: number;
  max?: number;
  color?: 'rose' | 'emerald' | 'amber' | 'blue' | 'violet' | 'slate';
  label?: string;
  showLabel?: boolean;
  height?: number;
}) {
  const pct = Math.min(100, (value / max) * 100);
  const colorMap: Record<string, string> = {
    rose: 'bg-rose-gradient',
    emerald: 'bg-gradient-to-r from-emerald-400 to-emerald-600',
    amber: 'bg-gradient-to-r from-amber-400 to-amber-600',
    blue: 'bg-gradient-to-r from-blue-400 to-blue-600',
    violet: 'bg-gradient-to-r from-violet-400 to-violet-600',
    slate: 'bg-gradient-to-r from-slate-400 to-slate-600',
  };
  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex items-center justify-between mb-1.5">
          {label && <span className="text-xs text-slate-500">{label}</span>}
          <span className="text-xs font-semibold font-data text-slate-700">{pct.toFixed(1)}%</span>
        </div>
      )}
      <div
        className="w-full rounded-full bg-slate-100 overflow-hidden"
        style={{ height }}
      >
        <div
          className={`${colorMap[color]} rounded-full transition-all duration-700 ease-out`}
          style={{ width: `${pct}%`, height: '100%' }}
        />
      </div>
    </div>
  );
}
