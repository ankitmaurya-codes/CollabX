import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Plus, Search, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import SmartImage from '../components/SmartImage';
import DepartmentIcon from '../components/DepartmentIcon';
import ProductCard from '../components/ProductCard';
import ProductFormModal from '../components/ProductFormModal';

const DepartmentDetailPage = () => {
  const { slug } = useParams();
  const { user, isAdmin, isManager } = useAuth();

  const [department, setDepartment] = useState(null);
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const fetchDepartment = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/departments/${slug}`);
      setDepartment(data.department);
      setItems(data.items || []);
      setCategories(data.categories || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load department details.'));
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchDepartment();
  }, [fetchDepartment]);

  const canManageThisDept =
    isAdmin ||
    (isManager &&
      department &&
      (user?.department?._id || user?.department)?.toString() === department._id?.toString());

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      !search.trim() ||
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.productId.toLowerCase().includes(search.toLowerCase()) ||
      item.categoryName.toLowerCase().includes(search.toLowerCase());
    const matchesCat = !categoryFilter || item.categoryName === categoryFilter;
    const matchesStatus = !statusFilter || item.status === statusFilter;
    return matchesSearch && matchesCat && matchesStatus;
  });

  if (loading) {
    return <div className="h-72 cx-card animate-pulse bg-card/60" />;
  }

  if (!department) {
    return (
      <div className="cx-card p-10 text-center space-y-4">
        <h2 className="text-xl font-bold">Department Not Found</h2>
        <Link to="/departments" className="cx-btn-primary inline-flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Back to Departments
        </Link>
      </div>
    );
  }

  const stats = department.stats || {};

  return (
    <div className="space-y-6">
      <Link to="/departments" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-primary">
        <ArrowLeft className="w-4 h-4" /> All Departments
      </Link>

      {/* Department Hero */}
      <div className="cx-card overflow-hidden grid lg:grid-cols-3">
        <div className="relative h-52 lg:h-auto bg-elevated">
          <SmartImage src={department.coverImage} alt={department.name} className="w-full h-full object-cover" />
        </div>
        <div className="lg:col-span-2 p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border"
                style={{
                  backgroundColor: `${department.accentColor}20`,
                  borderColor: `${department.accentColor}45`,
                  color: department.accentColor,
                }}
              >
                <DepartmentIcon name={department.iconName} className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-2xl sm:text-3xl font-extrabold">{department.name}</h1>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-elevated border border-subtle">
                    {department.code}
                  </span>
                </div>
                <p className="text-sm text-muted mt-1">{department.description}</p>
              </div>
            </div>

            {canManageThisDept && (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="cx-btn-primary inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Add Product
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-primary" /> {department.location}
            </span>
            {department.manager && (
              <span className="inline-flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-emerald-500" /> Manager: {department.manager.name}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-subtle">
            <div className="p-3 rounded-xl bg-elevated">
              <p className="text-[11px] text-muted font-semibold uppercase">Total Products</p>
              <p className="text-xl font-extrabold mt-0.5">{stats.totalProducts || 0}</p>
            </div>
            <div className="p-3 rounded-xl bg-elevated">
              <p className="text-[11px] text-muted font-semibold uppercase">Available</p>
              <p className="text-xl font-extrabold text-emerald-500 mt-0.5">{stats.availableProducts || 0}</p>
            </div>
            <div className="p-3 rounded-xl bg-elevated">
              <p className="text-[11px] text-muted font-semibold uppercase">Low Stock</p>
              <p className="text-xl font-extrabold text-amber-500 mt-0.5">{stats.lowStockCount || 0}</p>
            </div>
            <div className="p-3 rounded-xl bg-elevated">
              <p className="text-[11px] text-muted font-semibold uppercase">Out of Stock</p>
              <p className="text-xl font-extrabold text-rose-500 mt-0.5">{stats.outOfStockCount || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="cx-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search inside ${department.name}...`}
            className="cx-input w-full pl-10"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="cx-input sm:w-52"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="cx-input sm:w-44"
        >
          <option value="">All Statuses</option>
          <option value="Available">Available</option>
          <option value="Low Stock">Low Stock</option>
          <option value="Out of Stock">Out of Stock</option>
          <option value="Maintenance">Maintenance</option>
        </select>
      </div>

      {/* Products Grid */}
      {filteredItems.length === 0 ? (
        <div className="cx-card p-10 text-center text-muted">
          No products match the selected filters in {department.name}.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredItems.map((item) => (
            <ProductCard key={item._id} item={{ ...item, department }} />
          ))}
        </div>
      )}

      <ProductFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={() => fetchDepartment()}
        departments={[department]}
        lockedDepartmentId={department._id}
      />
    </div>
  );
};

export default DepartmentDetailPage;
