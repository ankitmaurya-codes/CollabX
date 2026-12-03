import { useCallback, useEffect, useState } from 'react';
import { Plus, ThumbsUp, Flame, X, CheckCircle2, XCircle, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

const RequestsPage = () => {
  const { user, isAdmin, isManager } = useAuth();
  const [requests, setRequests] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sort, setSort] = useState('votes');

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    department: '',
    categoryName: '',
    estimatedQuantity: 1,
    urgency: 'Medium',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [reqRes, deptRes] = await Promise.all([
        api.get('/requests', {
          params: {
            ...(deptFilter && { department: deptFilter }),
            ...(statusFilter && { status: statusFilter }),
            sort,
          },
        }),
        api.get('/departments'),
      ]);
      setRequests(reqRes.data.requests || []);
      const depts = deptRes.data.departments || [];
      setDepartments(depts);
      if (depts.length && !form.department) {
        setForm((f) => ({ ...f, department: depts[0]._id }));
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load requests.'));
    } finally {
      setLoading(false);
    }
  }, [deptFilter, statusFilter, sort]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim() || !form.department) {
      toast.error('Please fill in title, department, and description.');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/requests', {
        ...form,
        estimatedQuantity: Number(form.estimatedQuantity),
      });
      toast.success(data.message || 'Request submitted!');
      setModalOpen(false);
      setForm((f) => ({ ...f, title: '', categoryName: '', description: '', estimatedQuantity: 1 }));
      fetchData();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not submit request.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVote = async (requestId) => {
    try {
      const { data } = await api.post(`/requests/${requestId}/vote`);
      setRequests((prev) =>
        prev.map((r) =>
          r._id === requestId ? { ...r, votesCount: data.votesCount, hasVoted: data.hasVoted } : r
        )
      );
      toast.success(data.hasVoted ? 'Upvoted request!' : 'Vote removed.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Vote action failed.'));
    }
  };

  const handleStatusChange = async (requestId, status) => {
    try {
      const { data } = await api.patch(`/requests/${requestId}/status`, { status });
      setRequests((prev) => prev.map((r) => (r._id === requestId ? { ...r, ...data.request } : r)));
      toast.success(`Request marked as ${status}.`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to update request status.'));
    }
  };

  const canReview = (reqItem) => {
    if (isAdmin) return true;
    if (isManager) {
      const userDept = user?.department?._id || user?.department;
      return userDept && reqItem.department?._id === userDept.toString();
    }
    return false;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Community Demand & Voting</h1>
          <p className="text-sm text-muted mt-1">
            Request missing campus resources and upvote popular needs to prioritize procurement.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="cx-btn-primary inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Request New Product
        </button>
      </div>

      {/* Filters */}
      <div className="cx-card p-4 flex flex-wrap gap-3">
        <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="cx-input sm:w-52">
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d._id} value={d.slug}>
              {d.name}
            </option>
          ))}
        </select>

        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="cx-input sm:w-44">
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Under Review">Under Review</option>
          <option value="Approved">Approved</option>
          <option value="Fulfilled">Fulfilled</option>
          <option value="Rejected">Rejected</option>
        </select>

        <select value={sort} onChange={(e) => setSort(e.target.value)} className="cx-input sm:w-48">
          <option value="votes">Most Demanded (Votes)</option>
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      {/* Requests List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 cx-card animate-pulse bg-card/60" />
          ))}
        </div>
      ) : requests.length === 0 ? (
        <div className="cx-card p-10 text-center text-muted">
          No product requests match these filters yet. Be the first to request one!
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((reqItem, index) => (
            <div
              key={reqItem._id}
              className="cx-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4 min-w-0">
                <button
                  type="button"
                  onClick={() => handleVote(reqItem._id)}
                  className={`flex flex-col items-center justify-center min-w-[64px] py-2.5 px-3 rounded-xl border transition-all ${
                    reqItem.hasVoted
                      ? 'bg-primary text-white border-primary shadow-sm'
                      : 'bg-elevated border-subtle text-maintext hover:border-primary'
                  }`}
                  title={reqItem.hasVoted ? 'Click to remove vote' : 'Upvote this request'}
                >
                  <ThumbsUp className="w-4 h-4 mb-1" />
                  <span className="text-base font-extrabold leading-none">{reqItem.votesCount}</span>
                  <span className="text-[10px] uppercase tracking-wider mt-0.5 opacity-80">Votes</span>
                </button>

                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {sort === 'votes' && index < 3 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-500 border border-amber-500/30">
                        <Flame className="w-3 h-3" /> Top Demand
                      </span>
                    )}
                    <span
                      className="text-xs font-bold uppercase tracking-wider"
                      style={{ color: reqItem.department?.accentColor || '#3B82F6' }}
                    >
                      {reqItem.department?.name}
                    </span>
                    <StatusBadge status={reqItem.status} />
                    <StatusBadge status={reqItem.urgency} />
                  </div>

                  <h3 className="text-lg font-bold text-maintext">{reqItem.title}</h3>
                  <p className="text-sm text-muted">{reqItem.description}</p>
                  <p className="text-xs text-muted">
                    Requested by <strong className="text-maintext">{reqItem.requestedBy?.name || 'Student'}</strong> • Est. Qty: {reqItem.estimatedQuantity} • {new Date(reqItem.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {canReview(reqItem) && (
                <div className="flex flex-wrap items-center gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-subtle">
                  <button
                    type="button"
                    onClick={() => handleStatusChange(reqItem._id, 'Under Review')}
                    className="cx-btn-secondary text-xs inline-flex items-center gap-1"
                  >
                    <Clock className="w-3.5 h-3.5 text-sky-500" /> Review
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusChange(reqItem._id, 'Approved')}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 text-xs font-semibold hover:bg-emerald-500/25 inline-flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusChange(reqItem._id, 'Rejected')}
                    className="px-3 py-1.5 rounded-xl bg-rose-500/15 text-rose-500 border border-rose-500/30 text-xs font-semibold hover:bg-rose-500/25 inline-flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* New Request Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="cx-card w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-subtle pb-3">
              <h2 className="text-lg font-bold">Request a New Campus Resource</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-muted hover:text-maintext">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                  Product / Resource Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. New Match Footballs / Oscilloscope Probes"
                  className="cx-input w-full"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Department *
                  </label>
                  <select
                    required
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="cx-input w-full"
                  >
                    {departments.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={form.categoryName}
                    onChange={(e) => setForm({ ...form, categoryName: e.target.value })}
                    placeholder="e.g. Team Sports"
                    className="cx-input w-full"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Estimated Quantity
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.estimatedQuantity}
                    onChange={(e) => setForm({ ...form, estimatedQuantity: e.target.value })}
                    className="cx-input w-full"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Urgency
                  </label>
                  <select
                    value={form.urgency}
                    onChange={(e) => setForm({ ...form, urgency: e.target.value })}
                    className="cx-input w-full"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                  Why is this needed? *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe how students will benefit from this addition..."
                  className="cx-input w-full"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="cx-btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="cx-btn-primary">
                  {submitting ? 'Submitting...' : 'Submit & Cast Vote'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RequestsPage;
