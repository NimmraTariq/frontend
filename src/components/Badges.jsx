export function PriceBadge({ level }) {
  const styles = {
    BUDGET: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    MODERATE: 'bg-amber-50 text-amber-700 border-amber-200',
    PREMIUM: 'bg-purple-50 text-purple-700 border-purple-200',
  };
  const label = level ? level.charAt(0) + level.slice(1).toLowerCase() : '—';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        styles[level] || 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {label}
    </span>
  );
}

export function RoleBadge({ role }) {
  const isAdmin = role === 'ADMIN';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        isAdmin ? 'bg-amber-100 text-amber-800' : 'bg-brand-100 text-brand-800'
      }`}
    >
      {isAdmin ? 'Admin' : 'Student'}
    </span>
  );
}

export function ModeBadge({ mode }) {
  const map = {
    CASUAL_TRANSLATE: { label: 'Casual', cls: 'bg-teal-50 text-teal-700 border-teal-200' },
    FORMAL_TRANSLATE: { label: 'Formal', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    CULTURE_BUDDY: { label: 'Culture Buddy', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  };
  const cfg = map[mode] || { label: mode, cls: 'bg-slate-100 text-slate-700 border-slate-200' };
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

export function TagPill({ name }) {
  return (
    <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
      #{name}
    </span>
  );
}
