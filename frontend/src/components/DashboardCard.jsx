import React from 'react';

const TONE_MAP = {
  blue: {
    iconBg: 'bg-blue-50 text-blue-700 border-blue-100',
    accent: 'border-t-blue-600',
  },
  amber: {
    iconBg: 'bg-amber-50 text-amber-700 border-amber-100',
    accent: 'border-t-amber-500',
  },
  emerald: {
    iconBg: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    accent: 'border-t-emerald-600',
  },
  indigo: {
    iconBg: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    accent: 'border-t-indigo-600',
  },
  rose: {
    iconBg: 'bg-rose-50 text-rose-700 border-rose-100',
    accent: 'border-t-rose-600',
  },
  slate: {
    iconBg: 'bg-slate-100 text-slate-700 border-slate-200',
    accent: 'border-t-slate-600',
  },
};

const DashboardCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'blue',
  loading = false,
}) => {
  const palette = TONE_MAP[tone] || TONE_MAP.blue;

  return (
    <div
      className={`rounded-xl border border-slate-200 border-t-4 ${palette.accent} bg-white p-5 shadow-sm transition-shadow hover:shadow-md`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {title}
          </p>
          {loading ? (
            <div className="mt-2 h-8 w-24 animate-pulse rounded bg-slate-200" />
          ) : (
            <p className="mt-1.5 truncate text-2xl font-bold text-slate-900 sm:text-3xl">
              {value}
            </p>
          )}
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border ${palette.iconBg}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardCard;
