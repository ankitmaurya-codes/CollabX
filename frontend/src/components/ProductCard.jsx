import { Link } from 'react-router-dom';
import { ArrowUpRight, Package } from 'lucide-react';
import SmartImage from './SmartImage';
import StatusBadge from './StatusBadge';

const ProductCard = ({ item }) => {
  const deptName = item.department?.name || 'Department';
  const deptColor = item.department?.accentColor || '#3B82F6';

  return (
    <div className="cx-card overflow-hidden flex flex-col group hover:border-primary/50 transition-all duration-200">
      <Link to={`/products/${item._id}`} className="relative aspect-square bg-elevated overflow-hidden block">
        <SmartImage
          src={item.image}
          alt={item.name}
          fallbackSrc={item.department?.coverImage}
          className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 right-3">
          <StatusBadge status={item.status} />
        </div>
        <div className="absolute bottom-3 left-3">
          <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-app/85 text-maintext border border-subtle backdrop-blur-sm">
            {item.productId}
          </span>
        </div>
      </Link>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span
              className="text-[11px] font-semibold uppercase tracking-wider truncate"
              style={{ color: deptColor }}
            >
              {deptName}
            </span>
            <span className="text-[11px] text-muted truncate">{item.categoryName}</span>
          </div>
          <Link
            to={`/products/${item._id}`}
            className="font-semibold text-maintext hover:text-primary transition-colors line-clamp-1 block text-base"
          >
            {item.name}
          </Link>
        </div>

        <div className="pt-3 border-t border-subtle flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <Package className="w-3.5 h-3.5 text-primary" />
            <span>
              <strong className="text-maintext font-semibold">{item.availableQuantity}</strong>
              {' / '}
              {item.totalQuantity} avail
            </span>
          </div>

          <Link
            to={`/products/${item._id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            View Details
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
