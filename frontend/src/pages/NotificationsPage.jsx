import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Megaphone, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';

const NotificationsPage = () => {
  const { isAdmin } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const [announceOpen, setAnnounceOpen] = useState(false);
  const [announceForm, setAnnounceForm] = useState({ title: '', message: '', targetRole: 'all' });
  const [sending, setSending] = useState(false);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load notifications.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success('All notifications marked as read.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!announceForm.title.trim() || !announceForm.message.trim()) return;
    setSending(true);
    try {
      const { data } = await api.post('/notifications/announce', announceForm);
      toast.success(data.message || 'Announcement sent!');
      setAnnounceOpen(false);
      setAnnounceForm({ title: '', message: '', targetRole: 'all' });
      fetchNotifications();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to broadcast announcement.'));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Notifications</h1>
          <p className="text-sm text-muted mt-1">
            {unreadCount > 0 ? `${unreadCount} unread notification(s)` : 'You are all caught up.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {unreadCount > 0 && (
            <button type="button" onClick={markAllRead} className="cx-btn-secondary inline-flex items-center gap-1.5 text-xs">
              <CheckCheck className="w-4 h-4 text-emerald-500" /> Mark All Read
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => setAnnounceOpen((v) => !v)}
              className="cx-btn-primary inline-flex items-center gap-1.5 text-xs"
            >
              <Megaphone className="w-4 h-4" /> Send Announcement
            </button>
          )}
        </div>
      </div>

      {isAdmin && announceOpen && (
        <form onSubmit={handleBroadcast} className="cx-card p-5 space-y-4 border-primary/40">
          <h2 className="text-base font-bold">Campus-Wide Admin Announcement</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={announceForm.title}
              onChange={(e) => setAnnounceForm({ ...announceForm, title: e.target.value })}
              placeholder="Announcement Title"
              className="cx-input sm:col-span-2"
            />
            <select
              value={announceForm.targetRole}
              onChange={(e) => setAnnounceForm({ ...announceForm, targetRole: e.target.value })}
              className="cx-input"
            >
              <option value="all">All Users</option>
              <option value="student">Students Only</option>
              <option value="manager">Section Managers</option>
            </select>
          </div>
          <textarea
            rows={2}
            required
            value={announceForm.message}
            onChange={(e) => setAnnounceForm({ ...announceForm, message: e.target.value })}
            placeholder="Write announcement message..."
            className="cx-input w-full"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAnnounceOpen(false)} className="cx-btn-secondary text-xs">
              Cancel
            </button>
            <button type="submit" disabled={sending} className="cx-btn-primary text-xs">
              {sending ? 'Sending...' : 'Broadcast Now'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 cx-card animate-pulse bg-card/60" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="cx-card p-10 text-center text-muted space-y-2">
          <Bell className="w-8 h-8 mx-auto opacity-50" />
          <p>No notifications yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`cx-card p-4 flex items-start justify-between gap-4 ${
                !n.isRead ? 'border-primary/50 bg-primary/5' : ''
              }`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  {!n.isRead && <span className="w-2 h-2 rounded-full bg-primary shrink-0" />}
                  <h3 className="text-sm font-bold text-maintext">{n.title}</h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-elevated text-muted">
                    {n.type}
                  </span>
                </div>
                <p className="text-sm text-muted">{n.message}</p>
                <div className="flex items-center gap-3 text-xs text-muted pt-1">
                  <span>{new Date(n.createdAt).toLocaleString()}</span>
                  {n.link && n.link !== '/notifications' && (
                    <Link to={n.link} className="text-primary font-semibold hover:underline">
                      Open link
                    </Link>
                  )}
                </div>
              </div>

              {!n.isRead && (
                <button
                  type="button"
                  onClick={() => markRead(n._id)}
                  className="cx-btn-secondary text-xs shrink-0 inline-flex items-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" /> Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
