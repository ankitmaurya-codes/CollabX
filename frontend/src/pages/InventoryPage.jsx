import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Search, SlidersHorizontal, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import ProductFormModal from '../components/ProductFormModal';

const InventoryPage = () => {
  const { isManager, isAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [items, setItems] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [department, setDepartment] = useState(searchParams.get('department') || '');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [borrowable, setBorrowable] = useState('');
  const [sort, setSort] = useState('name');
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    setSearch(searchParams.get('search') || '');
  }, [searchParams]);

  const fetchDepartments = useCallback(async () => {
    try {
      const { data } = await api.get('/departments');
      setDepartments(data.departments || []);
    } catch {
      // handled when loading items
    }
  }, []);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { sort, limit: 150 };
      if (search.trim()) params.search = search.trim();
      if (department) params.department = department;
      if (category) params.category = category;
      if (status) params.status = status;
      if (borrowable) params.borrowable = borrowable;

      const { data } = await api.get('/items', { params });
      setItems(data.items || []);
      setCategories(data.categories || []);
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to fetch inventory from server.');
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [search, department, category, status, borrowable, sort]);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchItems();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchItems]);

  const resetFilters = () => {
    setSearch('');
    setDepartment('');
    setCategory('');
    setStatus('');
    setBorrowable('');
    setSort('name');
    setSearchParams({});
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Campus Inventory</h1>
          <p className="text-sm text-muted mt-1">
            Browse, search, and filter all resources across 8 campus departments ({items.length} shown).
          </p>
        </div>

        {(isManager || isAdmin) && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="cx-btn-primary inline-flex items-center gap-2 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        )}
      </div>

      {/* Filters Toolbar */}
      <div className="cx-card p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by product name, ID, or keyword..."
              className="cx-input w-full pl-10"
            />
          </div>

          <select
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setCategory('');
            }}
            className="cx-input"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d._id} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>

          <select value={category} onChange={(e) => setCategory(e.target.value)} className="cx-input">
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select value={status} onChange={(e) => setStatus(e.target.value)} className="cx-input">
            <option value="">All Availability</option>
            <option value="Available">Available</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
            <option value="Maintenance">Maintenance</option>
          </select>

          <select value={sort} onChange={(e) => setSort(e.target.value)} className="cx-input">
            <option value="name">Sort: Name (A–Z)</option>
            <option value="-name">Sort: Name (Z–A)</option>
            <option value="quantity">Sort: Most Available</option>
            <option value="low_stock">Sort: Lowest Stock</option>
            <option value="newest">Sort: Newest Added</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 text-muted font-medium">
              <SlidersHorizontal className="w-3.5 h-3.5" /> Type:
            </span>
            <button
              type="button"
              onClick={() => setBorrowable('')}
              className={`px-2.5 py-1 rounded-lg border ${!borrowable ? 'bg-primary text-white border-primary' : 'border-subtle text-muted'}`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setBorrowable('true')}
              className={`px-2.5 py-1 rounded-lg border ${borrowable === 'true' ? 'bg-primary text-white border-primary' : 'border-subtle text-muted'}`}
            >
              Borrowable
            </button>
            <button
              type="button"
              onClick={() => setBorrowable('false')}
              className={`px-2.5 py-1 rounded-lg border ${borrowable === 'false' ? 'bg-primary text-white border-primary' : 'border-subtle text-muted'}`}
            >
              Consumable / Fixed
            </button>
          </div>

          <button type="button" onClick={resetFilters} className="text-primary font-semibold hover:underline">
            Reset Filters
          </button>
        </div>
      </div>

      {error && (
        <div className="cx-card p-5 border-rose-500/40 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-rose-500">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </div>
          <button type="button" onClick={fetchItems} className="cx-btn-secondary text-xs">
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="h-80 cx-card animate-pulse bg-card/60" />
          ))}
        </div>
      ) : !error && items.length === 0 ? (
        <div className="cx-card p-10 text-center space-y-3">
          <p className="text-muted">No inventory items matched your search or filter criteria.</p>
          <button type="button" onClick={resetFilters} className="cx-btn-secondary">
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((item) => (
            <ProductCard key={item._id} item={item} />
          ))}
        </div>
      )}

      <ProductFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={() => fetchItems()}
        departments={departments}
      />
    </div>
  );
};

export default InventoryPage;
