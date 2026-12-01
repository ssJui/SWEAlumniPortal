const COLOR_MAP = {
  navy: 'bg-navy-100 text-navy-800 border-navy-200',
  blue: 'bg-sky-50 text-sky-700 border-sky-200',
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  red: 'bg-red-50 text-red-700 border-red-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function Badge({ children, color = 'slate', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        COLOR_MAP[color] || COLOR_MAP.slate
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const normalized = (status || '').toLowerCase();
  const map = {
    active: { color: 'green', label: 'Active' },
    approved: { color: 'green', label: 'Approved' },
    accepted: { color: 'green', label: 'Accepted' },
    published: { color: 'green', label: 'Published' },
    registered: { color: 'green', label: 'Registered' },
    upcoming: { color: 'blue', label: 'Upcoming' },
    pending: { color: 'amber', label: 'Pending' },
    draft: { color: 'slate', label: 'Draft' },
    past: { color: 'slate', label: 'Past' },
    closed: { color: 'slate', label: 'Closed' },
    dismissed: { color: 'slate', label: 'Dismissed' },
    rejected: { color: 'red', label: 'Rejected' },
    suspended: { color: 'red', label: 'Suspended' },
    cancelled: { color: 'red', label: 'Cancelled' },
    removed: { color: 'red', label: 'Removed' },
  };
  const cfg = map[normalized] || { color: 'slate', label: status || 'Unknown' };
  return <Badge color={cfg.color}>{cfg.label}</Badge>;
}
