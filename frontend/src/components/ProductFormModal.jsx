import { useEffect, useState } from 'react';
import { X, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ProductFormModal = ({ isOpen, onClose, onSaved, departments = [], initialItem = null, lockedDepartmentId = '' }) => {
  const { user, isManager } = useAuth();
  const isEdit = Boolean(initialItem);

  const [form, setForm] = useState({
    name: '',
    productId: '',
    description: '',
    department: '',
    categoryName: '',
    image: '',
    totalQuantity: 10,
    availableQuantity: 10,
    unitPrice: 0,
    status: 'Available',
    isBorrowable: true,
    isConsumable: false,
    location: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialItem) {
      setForm({
        name: initialItem.name || '',
        productId: initialItem.productId || '',
        description: initialItem.description || '',
        department: initialItem.department?._id || initialItem.department || '',
        categoryName: initialItem.categoryName || '',
        image: initialItem.image || '',
        totalQuantity: initialItem.totalQuantity ?? 0,
        availableQuantity: initialItem.availableQuantity ?? 0,
        unitPrice: initialItem.unitPrice ?? 0,
        status: initialItem.status || 'Available',
        isBorrowable: initialItem.isBorrowable ?? true,
        isConsumable: initialItem.isConsumable ?? false,
        location: initialItem.location || '',
      });
    } else {
      const managerDeptId = isManager ? (user?.department?._id || user?.department || '') : '';
      const defaultDept = lockedDepartmentId || managerDeptId || departments[0]?._id || '';
      const matchedDept = departments.find((d) => d._id === defaultDept);
      setForm({
        name: '',
        productId: '',
        description: '',
        department: defaultDept,
        categoryName: '',
        image: matchedDept?.coverImage || '',
        totalQuantity: 10,
        availableQuantity: 10,
        unitPrice: 0,
        status: 'Available',
        isBorrowable: true,
        isConsumable: false,
        location: matchedDept?.location || '',
      });
    }
  }, [isOpen, initialItem, lockedDepartmentId, departments, isManager, user]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.description.trim() || !form.department || !form.categoryName.trim()) {
      toast.error('Please complete Name, Department, Category, and Description.');
      return;
    }

    if (Number(form.availableQuantity) > Number(form.totalQuantity)) {
      toast.error('Available quantity cannot exceed total quantity.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
        categoryName: form.categoryName.trim(),
        totalQuantity: Number(form.totalQuantity),
        availableQuantity: Number(form.availableQuantity),
        unitPrice: Number(form.unitPrice) || 0,
      };

      const { data } = isEdit
        ? await api.put(`/items/${initialItem._id}`, payload)
        : await api.post('/items', payload);

      toast.success(data.message || (isEdit ? 'Product updated.' : 'Product added.'));
      onSaved(data.item);
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save product.'));
    } finally {
      setSubmitting(false);
    }
  };

  const deptDisabled = isEdit || isManager || Boolean(lockedDepartmentId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="cx-card w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-subtle pb-3">
          <h2 className="text-xl font-bold">{isEdit ? `Edit ${initialItem.name}` : 'Add New Product'}</h2>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-elevated text-muted">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Raspberry Pi 5 Kit"
                className="cx-input w-full"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                Department *
              </label>
              <select
                required
                disabled={deptDisabled}
                value={form.department}
                onChange={(e) => {
                  const dept = departments.find((d) => d._id === e.target.value);
                  setForm({
                    ...form,
                    department: e.target.value,
                    image: form.image || dept?.coverImage || '',
                    location: form.location || dept?.location || '',
                  });
                }}
                className="cx-input w-full disabled:opacity-60"
              >
                <option value="">Select department</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name} ({d.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                Category *
              </label>
              <input
                type="text"
                required
                value={form.categoryName}
                onChange={(e) => setForm({ ...form, categoryName: e.target.value })}
                placeholder="e.g. Microcontrollers"
                className="cx-input w-full"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                Product ID {isEdit ? '(Locked)' : '(Optional auto-generated)'}
              </label>
              <input
                type="text"
                disabled={isEdit}
                value={form.productId}
                onChange={(e) => setForm({ ...form, productId: e.target.value.toUpperCase() })}
                placeholder="Auto e.g. ELC-011"
                className="cx-input w-full disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
              Description *
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Technical specifications, usage notes, and condition..."
              className="cx-input w-full"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                Total Qty *
              </label>
              <input
                type="number"
                min={0}
                required
                value={form.totalQuantity}
                onChange={(e) => setForm({ ...form, totalQuantity: e.target.value })}
                className="cx-input w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                Available Qty *
              </label>
              <input
                type="number"
                min={0}
                required
                value={form.availableQuantity}
                onChange={(e) => setForm({ ...form, availableQuantity: e.target.value })}
                className="cx-input w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                Unit Price (₹)
              </label>
              <input
                type="number"
                min={0}
                value={form.unitPrice}
                onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
                className="cx-input w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                Status Override
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="cx-input w-full"
              >
                <option value="Available">Auto (Stock-based)</option>
                <option value="Maintenance">Maintenance</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                Image Path / URL
              </label>
              <input
                type="text"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="/assets/products/..."
                className="cx-input w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                Storage Location
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Lab Cabinet B2"
                className="cx-input w-full"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.isBorrowable && !form.isConsumable}
                onChange={(e) =>
                  setForm({
                    ...form,
                    isBorrowable: e.target.checked,
                    isConsumable: e.target.checked ? false : form.isConsumable,
                  })
                }
                className="rounded border-subtle accent-primary"
              />
              <span>Eligible for Student Borrowing</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.isConsumable}
                onChange={(e) =>
                  setForm({
                    ...form,
                    isConsumable: e.target.checked,
                    isBorrowable: e.target.checked ? false : form.isBorrowable,
                  })
                }
                className="rounded border-subtle accent-primary"
              />
              <span>Consumable Item (Non-returnable)</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-subtle">
            <button type="button" onClick={onClose} className="cx-btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="cx-btn-primary inline-flex items-center gap-2">
              <Save className="w-4 h-4" />
              {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductFormModal;
