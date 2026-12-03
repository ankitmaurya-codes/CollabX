const BADGE_STYLES = {
  Available: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30',
  'Low Stock': 'bg-amber-500/15 text-amber-500 border-amber-500/30',
  'Out of Stock': 'bg-rose-500/15 text-rose-500 border-rose-500/30',
  Maintenance: 'bg-violet-500/15 text-violet-500 border-violet-500/30',
  Pending: 'bg-amber-500/15 text-amber-500 border-amber-500/30',
  'Under Review': 'bg-sky-500/15 text-sky-500 border-sky-500/30',
  Approved: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30',
  Fulfilled: 'bg-blue-500/15 text-blue-500 border-blue-500/30',
  Borrowed: 'bg-sky-500/15 text-sky-500 border-sky-500/30',
  Returned: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30',
  Overdue: 'bg-rose-500/15 text-rose-500 border-rose-500/30',
  Rejected: 'bg-rose-500/15 text-rose-500 border-rose-500/30',
  High: 'bg-rose-500/15 text-rose-500 border-rose-500/30',
  Medium: 'bg-amber-500/15 text-amber-500 border-amber-500/30',
  Low: 'bg-slate-500/15 text-slate-400 border-slate-500/30',
};

const StatusBadge = ({ status, className = '' }) => {
  const style = BADGE_STYLES[status] || 'bg-slate-500/15 text-slate-400 border-slate-500/30';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${style} ${className}`}
    >
      {status}
    </span>
  );
};

export default StatusBadge;
