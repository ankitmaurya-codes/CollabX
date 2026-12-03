import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowLeftRight,
  Download,
  Edit3,
  MapPin,
  Package,
  Printer,
  QrCode,
  Trash2,
  Tag,
} from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import SmartImage from '../components/SmartImage';
import StatusBadge from '../components/StatusBadge';
import ProductFormModal from '../components/ProductFormModal';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin, isManager } = useAuth();
  const qrContainerRef = useRef(null);

  const [item, setItem] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);

  // Borrow modal state
  const [borrowOpen, setBorrowOpen] = useState(false);
  const [borrowForm, setBorrowForm] = useState({
    quantity: 1,
    expectedReturnDate: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
    purpose: '',
  });
  const [borrowing, setBorrowing] = useState(false);

  // Quick stock update
  const [quickQty, setQuickQty] = useState(0);
  const [updatingStock, setUpdatingStock] = useState(false);

  const fetchItem = useCallback(async () => {
    setLoading(true);
    try {
      const [{ data }, deptRes] = await Promise.all([
        api.get(`/items/${id}`),
        api.get('/departments'),
      ]);
      setItem(data.item);
      setQuickQty(data.item.availableQuantity);
      setDepartments(deptRes.data.departments || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load product details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchItem();
  }, [fetchItem]);

  const canManageItem =
    isAdmin ||
    (isManager &&
      item &&
      (user?.department?._id || user?.department)?.toString() === item.department?._id?.toString());

  const productPublicUrl = `${window.location.origin}/products/${item?._id || id}`;

  const handleDownloadQR = () => {
    const canvas = qrContainerRef.current?.querySelector('canvas');
    if (!canvas) return;
    const pngUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = `${item.productId || 'collabx'}-qr.png`;
    link.click();
    toast.success('QR code PNG downloaded.');
  };

  const handlePrintQR = () => {
    window.print();
  };

  const handleBorrowSubmit = async (e) => {
    e.preventDefault();
    if (!borrowForm.purpose.trim()) {
      toast.error('Please state the purpose for borrowing.');
      return;
    }
    setBorrowing(true);
    try {
      const { data } = await api.post('/borrows', {
        itemId: item._id,
        quantity: Number(borrowForm.quantity),
        expectedReturnDate: borrowForm.expectedReturnDate,
        purpose: borrowForm.purpose.trim(),
      });
      toast.success(data.message || 'Borrow request submitted!');
      setBorrowOpen(false);
      setBorrowForm((p) => ({ ...p, purpose: '' }));
    } catch (err) {
      toast.error(getErrorMessage(err, 'Borrow request failed.'));
    } finally {
      setBorrowing(false);
    }
  };

  const handleQuickStockSave = async () => {
    setUpdatingStock(true);
    try {
      const { data } = await api.patch(`/items/${item._id}/stock`, {
        availableQuantity: Number(quickQty),
      });
      setItem(data.item);
      toast.success('Available stock updated.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Stock update failed.'));
    } finally {
      setUpdatingStock(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete ${item.name} (${item.productId}) permanently?`)) return;
    try {
      await api.delete(`/items/${item._id}`);
      toast.success('Product deleted.');
      navigate('/inventory');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Delete failed.'));
    }
  };

  if (loading) return <div className="h-96 cx-card animate-pulse bg-card/60" />;

  if (!item) {
    return (
      <div className="cx-card p-10 text-center space-y-4">
        <h2 className="text-xl font-bold">Product Not Found</h2>
        <Link to="/inventory" className="cx-btn-primary inline-flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Back to Inventory
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 no-print">
        <Link to="/inventory" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-primary">
          <ArrowLeft className="w-4 h-4" /> Back to Inventory
        </Link>

        {canManageItem && (
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setEditOpen(true)} className="cx-btn-secondary inline-flex items-center gap-1.5">
              <Edit3 className="w-4 h-4" /> Edit
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="px-3.5 py-2 rounded-xl border border-rose-500/40 text-rose-500 text-sm font-semibold hover:bg-rose-500/10 inline-flex items-center gap-1.5"
            >
              <Trash2 className="w-4 h-4" /> Delete
            </button>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Product Details Card */}
        <div className="lg:col-span-2 cx-card p-6 grid md:grid-cols-2 gap-6">
          <div className="aspect-square rounded-2xl bg-elevated border border-subtle overflow-hidden flex items-center justify-center p-4">
            <SmartImage
              src={item.image}
              alt={item.name}
              fallbackSrc={item.department?.coverImage}
              className="w-full h-full object-contain"
            />
          </div>

          <div className="flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-elevated border border-subtle">
                  {item.productId}
                </span>
                <StatusBadge status={item.status} />
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-primary/15 text-primary">
                  {item.isConsumable ? 'Consumable' : item.isBorrowable ? 'Borrowable' : 'Fixed Asset'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold">{item.name}</h1>

              <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
                <Link
                  to={`/departments/${item.department?.slug}`}
                  className="font-semibold hover:underline"
                  style={{ color: item.department?.accentColor || '#3B82F6' }}
                >
                  {item.department?.name}
                </Link>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5" /> {item.categoryName}
                </span>
              </div>

              <p className="text-sm text-muted leading-relaxed">{item.description}</p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-elevated border border-subtle">
                  <p className="text-[11px] text-muted uppercase font-semibold">Available</p>
                  <p className="text-xl font-extrabold text-emerald-500 mt-0.5">{item.availableQuantity}</p>
                </div>
                <div className="p-3 rounded-xl bg-elevated border border-subtle">
                  <p className="text-[11px] text-muted uppercase font-semibold">Total</p>
                  <p className="text-xl font-extrabold mt-0.5">{item.totalQuantity}</p>
                </div>
                <div className="p-3 rounded-xl bg-elevated border border-subtle">
                  <p className="text-[11px] text-muted uppercase font-semibold">Unit Value</p>
                  <p className="text-xl font-extrabold mt-0.5">₹{item.unitPrice || 0}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted">
                <MapPin className="w-4 h-4 text-primary" />
                <span>Location: <strong className="text-maintext">{item.location}</strong></span>
              </div>

              {item.isBorrowable && !item.isConsumable ? (
                <button
                  type="button"
                  disabled={item.availableQuantity <= 0 || item.status === 'Maintenance'}
                  onClick={() => setBorrowOpen(true)}
                  className="cx-btn-primary w-full inline-flex items-center justify-center gap-2 py-2.5"
                >
                  <ArrowLeftRight className="w-4 h-4" />
                  {item.availableQuantity > 0 && item.status !== 'Maintenance'
                    ? 'Request to Borrow Resource'
                    : 'Currently Unavailable for Borrowing'}
                </button>
              ) : (
                <div className="p-3 rounded-xl bg-elevated border border-subtle text-xs text-muted flex items-center gap-2">
                  <Package className="w-4 h-4 text-secondary shrink-0" />
                  <span>
                    {item.isConsumable
                      ? 'Consumable supply — request via department desk or Community Requests.'
                      : 'Fixed facility asset — available for on-site department use.'}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: QR Tag + Manager Quick Stock */}
        <div className="space-y-6">
          <div className="cx-card p-6 flex flex-col items-center text-center gap-4">
            <div className="flex items-center gap-2 text-sm font-bold">
              <QrCode className="w-4 h-4 text-secondary" />
              <span>Asset QR Tag</span>
            </div>

            <div ref={qrContainerRef} className="p-4 rounded-2xl bg-white border border-subtle shadow-sm">
              <QRCodeCanvas value={productPublicUrl} size={172} level="M" includeMargin />
            </div>

            <div className="space-y-1">
              <p className="text-sm font-bold">{item.name}</p>
              <p className="text-xs font-mono text-muted">{item.productId} • {item.department?.name}</p>
            </div>

            <div className="flex w-full gap-2.5 no-print">
              <button
                type="button"
                onClick={handleDownloadQR}
                className="cx-btn-secondary flex-1 inline-flex items-center justify-center gap-1.5 text-xs"
              >
                <Download className="w-3.5 h-3.5" /> Download
              </button>
              <button
                type="button"
                onClick={handlePrintQR}
                className="cx-btn-primary flex-1 inline-flex items-center justify-center gap-1.5 text-xs"
              >
                <Printer className="w-3.5 h-3.5" /> Print Label
              </button>
            </div>
          </div>

          {canManageItem && (
            <div className="cx-card p-5 space-y-3 no-print">
              <h3 className="text-sm font-bold">Quick Stock Adjustment</h3>
              <p className="text-xs text-muted">Update available count (max {item.totalQuantity})</p>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  max={item.totalQuantity}
                  value={quickQty}
                  onChange={(e) => setQuickQty(e.target.value)}
                  className="cx-input w-full"
                />
                <button
                  type="button"
                  disabled={updatingStock}
                  onClick={handleQuickStockSave}
                  className="cx-btn-primary whitespace-nowrap"
                >
                  {updatingStock ? 'Saving...' : 'Update'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Borrow Request Modal */}
      {borrowOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="cx-card w-full max-w-md p-6 space-y-4">
            <h2 className="text-lg font-bold">Borrow {item.name}</h2>
            <form onSubmit={handleBorrowSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                  Quantity (Max {item.availableQuantity})
                </label>
                <input
                  type="number"
                  min={1}
                  max={item.availableQuantity}
                  required
                  value={borrowForm.quantity}
                  onChange={(e) => setBorrowForm({ ...borrowForm, quantity: e.target.value })}
                  className="cx-input w-full"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                  Expected Return Date
                </label>
                <input
                  type="date"
                  required
                  min={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
                  value={borrowForm.expectedReturnDate}
                  onChange={(e) => setBorrowForm({ ...borrowForm, expectedReturnDate: e.target.value })}
                  className="cx-input w-full"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                  Academic / Activity Purpose
                </label>
                <textarea
                  rows={3}
                  required
                  value={borrowForm.purpose}
                  onChange={(e) => setBorrowForm({ ...borrowForm, purpose: e.target.value })}
                  placeholder="e.g. Robotics club workshop / Lab experiment..."
                  className="cx-input w-full"
                />
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setBorrowOpen(false)} className="cx-btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={borrowing} className="cx-btn-primary">
                  {borrowing ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ProductFormModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        onSaved={(updated) => {
          setItem(updated);
          setQuickQty(updated.availableQuantity);
        }}
        departments={departments}
        initialItem={item}
      />
    </div>
  );
};

export default ProductDetailPage;
