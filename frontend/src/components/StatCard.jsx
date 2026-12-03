const StatCard = ({ title, value, subtitle, icon: Icon, accentColor = '#3B82F6' }) => {
  return (
    <div className="cx-card p-5 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted truncate">{title}</p>
        <p className="text-2xl sm:text-3xl font-extrabold text-maintext mt-1.5">{value}</p>
        {subtitle && <p className="text-xs text-muted mt-1 truncate">{subtitle}</p>}
      </div>
      {Icon && (
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border"
          style={{
            backgroundColor: `${accentColor}1A`,
            borderColor: `${accentColor}40`,
            color: accentColor,
          }}
        >
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
};

export default StatCard;
