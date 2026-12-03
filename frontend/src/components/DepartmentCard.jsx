import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import SmartImage from './SmartImage';
import DepartmentIcon from './DepartmentIcon';

const DepartmentCard = ({ department }) => {
  const stats = department.stats || {};
  const accent = department.accentColor || '#3B82F6';

  return (
    <Link
      to={`/departments/${department.slug}`}
      className="cx-card overflow-hidden flex flex-col group hover:border-primary/60 transition-all duration-200"
    >
      <div className="relative h-40 bg-elevated overflow-hidden">
        <SmartImage
          src={department.coverImage}
          alt={`${department.name} Department`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div
          className="absolute top-3 left-3 w-10 h-10 rounded-xl flex items-center justify-center border border-white/20 backdrop-blur-md shadow-md"
          style={{ backgroundColor: `${accent}33`, color: '#FFFFFF' }}
        >
          <DepartmentIcon name={department.iconName} className="w-5 h-5" />
        </div>
        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-app/80 text-maintext border border-subtle backdrop-blur-sm">
          {stats.totalProducts ?? 0} Products
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-maintext group-hover:text-primary transition-colors">
              {department.name}
            </h3>
            <span className="text-xs font-mono font-semibold text-muted">{department.code}</span>
          </div>
          <p className="text-sm text-muted mt-1.5 line-clamp-2">{department.description}</p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: accent }} />
            <span className="truncate">{department.location}</span>
          </div>

          <div className="pt-3 border-t border-subtle flex items-center justify-between text-xs">
            <div className="flex items-center gap-3">
              <span className="text-emerald-500 font-semibold">
                {stats.availableUnits ?? 0} units
              </span>
              {(stats.lowStockCount || 0) > 0 && (
                <span className="text-amber-500 font-semibold">{stats.lowStockCount} low</span>
              )}
              {(stats.outOfStockCount || 0) > 0 && (
                <span className="text-rose-500 font-semibold">{stats.outOfStockCount} out</span>
              )}
            </div>
            <span className="inline-flex items-center gap-1 font-semibold text-primary">
              Explore <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default DepartmentCard;
