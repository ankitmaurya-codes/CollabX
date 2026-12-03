import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, XCircle, RotateCcw, PackageCheck, Calendar, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import SmartImage from '../components/SmartImage';

const BorrowingPage = () => {
  const { isManager, isAdmin } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/borrows', {
        params: statusFilter ? { status: statusFilter } : {},
      });
      setRecords(data.records || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to fetch borrowing records.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const handleStatusAction = async (id, status) => {
    try {
      const { data } = await api.patch(`/borrows/${id}/status`, { status });
      setRecords((prev) => prev.map((r) => (r._id === id ? data.record : r)));
      toast.success(data.message || `Updated to ${status}`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update borrow record.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Resource Borrowing</h1>
          <p className="text-sm text-muted mt-1">
            {isManager
              ? 'Approve, issue, and track returns for your assigned department.'
              : isAdmin
              ? 'Monitor and manage borrowing workflows across all campus departments.'
              : 'Track your active borrowed resources, due dates, and borrowing history.'}
          </p>
        </div>

        <Link to="/inventory?borrowable=true" className="cx-btn-primary inline-flex items-center gap-2 self-start sm:self-auto">
          <Plus className="w-4 h-4" /> Borrow New Resource
        </Link>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {['', 'Pending', 'Approved', 'Borrowed', 'Overdue', 'Returned', 'Rejected'].map((st) => (
          <button
            key={st || 'all'}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
              statusFilter === st
                ? 'bg-primary text-white border-primary'
                : 'bg-card border-subtle text-muted hover:text-maintext'
            }`}
          >
            {st || 'All Records'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 cx-card animate-pulse bg-card/60" />
          ))}
        </div>
      ) : records.length === 0 ? (
        <div className="cx-card p-10 text-center space-y-3">
          <p className="text-muted">No borrowing records found for this filter.</p>
          <Link to="/inventory" className="cx-btn-secondary inline-block">
            Browse Borrowable Inventory
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {records.map((rec) => (
            <div
              key={rec._id}
              className="cx-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4 min-w-0">
                <Link
                  to={`/products/${rec.item?._id}`}
                  className="w-16 h-16 rounded-xl bg-elevated border border-subtle overflow-hidden shrink-0"
                >
                  <SmartImage
                    src={rec.item?.image}
                    alt={rec.item?.name}
                    className="w-full h-full object-contain p-1.5"
                  />
                </Link>

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/products/${rec.item?._id}`} className="font-bold text-base hover:text-primary">
                      {rec.item?.name || 'Product'}
                    </Link>
                    <span className="text-xs font-mono text-muted">({rec.item?.productId})</span>
                    <StatusBadge status={rec.status} />
                  </div>

                  <p className="text-xs text-muted">
                    Department: <strong className="text-maintext">{rec.department?.name}</strong> • Qty:{' '}
                    <strong className="text-maintext">{rec.quantity}</strong> • Borrower:{' '}
                    <strong className="text-maintext">{rec.user?.name}</strong>
                  </p>
                  <p className="text-xs text-muted">Purpose: {rec.purpose}</p>

                  <div className="flex flex-wrap items-center gap-4 text-[11px] text-muted pt-1">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-primary" />
                      Requested: {new Date(rec.createdAt).toLocaleDateString()}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-amber-500" />
                      Due: {new Date(rec.expectedReturnDate).toLocaleDateString()}
                    </span>
                    {rec.actualReturnDate && (
                      <span className="inline-flex items-center gap-1 text-emerald-500 font-semibold">
                        Returned: {new Date(rec.actualReturnDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {(isManager || isAdmin) && (
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {rec.status === 'Pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleStatusAction(rec._id, 'Approved')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 text-xs font-semibold hover:bg-emerald-500/25 inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusAction(rec._id, 'Borrowed')}
                        className="px-3 py-1.5 rounded-xl bg-sky-500/15 text-sky-500 border border-sky-500/30 text-xs font-semibold hover:bg-sky-500/25 inline-flex items-center gap-1"
                      >
                        <PackageCheck className="w-3.5 h-3.5" /> Issue Now
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusAction(rec._id, 'Rejected')}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/15 text-rose-500 border border-rose-500/30 text-xs font-semibold hover:bg-rose-500/25 inline-flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </>
                  )}

                  {rec.status === 'Approved' && (
                    <button
                      type="button"
                      onClick={() => handleStatusAction(rec._id, 'Borrowed')}
                      className="px-3 py-1.5 rounded-xl bg-sky-500/15 text-sky-500 border border-sky-500/30 text-xs font-semibold hover:bg-sky-500/25 inline-flex items-center gap-1"
                    >
                      <PackageCheck className="w-3.5 h-3.5" /> Mark Borrowed
                    </button>
                  )}

                  {['Approved', 'Borrowed', 'Overdue'].includes(rec.status) && (
                    <button
                      type="button"
                      onClick={() => handleStatusAction(rec._id, 'Returned')}
                      className="px-3 py-1.5 rounded-xl bg-primary text-white text-xs font-semibold hover:opacity-90 inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Mark Returned
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BorrowingPage;
