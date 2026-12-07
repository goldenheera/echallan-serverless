import React from 'react';

const STATUS_STYLES = {
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  PAID: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  DISPUTED: 'bg-rose-50 text-rose-800 border-rose-200',
  SUCCESS: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  FAILED: 'bg-rose-50 text-rose-800 border-rose-200',
  ACTIVE: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  INACTIVE: 'bg-slate-100 text-slate-600 border-slate-300',
  ADMIN: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  TRAFFIC_POLICE: 'bg-sky-50 text-sky-800 border-sky-200',
  CITIZEN: 'bg-slate-100 text-slate-700 border-slate-200',
};

const DOT_STYLES = {
  PENDING: 'bg-amber-500',
  PAID: 'bg-emerald-500',
  DISPUTED: 'bg-rose-500',
  SUCCESS: 'bg-emerald-500',
  FAILED: 'bg-rose-500',
  ACTIVE: 'bg-emerald-500',
  INACTIVE: 'bg-slate-400',
};

const StatusBadge = ({ status, label }) => {
  const normalized = String(status || '').toUpperCase();
  const badgeStyle =
    STATUS_STYLES[normalized] || 'bg-slate-100 text-slate-700 border-slate-200';
  const dotStyle = DOT_STYLES[normalized];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${badgeStyle}`}
    >
      {dotStyle && <span className={`h-1.5 w-1.5 rounded-full ${dotStyle}`} />}
      {label || normalized.replace('_', ' ')}
    </span>
  );
};

export default StatusBadge;
