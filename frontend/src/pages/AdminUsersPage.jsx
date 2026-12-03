import { useCallback, useEffect, useState } from 'react';
import { Search, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, deptRes] = await Promise.all([
        api.get('/users', { params: { ...(roleFilter && { role: roleFilter }), ...(search && { search }) } }),
        api.get('/departments'),
      ]);
      setUsers(usersRes.data.users || []);
      setDepartments(deptRes.data.departments || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load users.'));
    } finally {
      setLoading(false);
    }
  }, [roleFilter, search]);

  useEffect(() => {
    const t = setTimeout(fetchData, 200);
    return () => clearTimeout(t);
  }, [fetchData]);

  const handleUpdateUser = async (userId, updates) => {
    try {
      const { data } = await api.patch(`/users/${userId}`, updates);
      setUsers((prev) => prev.map((u) => (u._id === userId ? data.user : u)));
      toast.success('User permissions updated.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update user.'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2">
          <ShieldCheck className="w-7 h-7 text-primary" /> Users & Role Management
        </h1>
        <p className="text-sm text-muted mt-1">
          Assign roles, scope Section Managers to specific departments, and manage account access.
        </p>
      </div>

      <div className="cx-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or campus ID..."
            className="cx-input w-full pl-10"
          />
        </div>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="cx-input sm:w-48">
          <option value="">All Roles</option>
          <option value="student">Students</option>
          <option value="manager">Section Managers</option>
          <option value="admin">Super Admins</option>
        </select>
      </div>

      <div className="cx-card overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-subtle text-xs font-bold uppercase tracking-wider text-muted">
              <th className="p-4">User</th>
              <th className="p-4">Campus ID</th>
              <th className="p-4">Role</th>
              <th className="p-4">Assigned Department</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-subtle text-sm">
            {loading ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-muted">
                  Loading users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-muted">
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u._id} className="hover:bg-elevated/50 transition-colors">
                  <td className="p-4">
                    <p className="font-semibold text-maintext">{u.name}</p>
                    <p className="text-xs text-muted">{u.email}</p>
                  </td>
                  <td className="p-4 font-mono text-xs text-muted">{u.campusId || '—'}</td>
                  <td className="p-4">
                    <select
                      value={u.role}
                      onChange={(e) => {
                        const nextRole = e.target.value;
                        const payload = { role: nextRole };
                        if (nextRole === 'manager' && !u.department && departments[0]) {
                          payload.department = departments[0]._id;
                        }
                        handleUpdateUser(u._id, payload);
                      }}
                      className="cx-input py-1.5 text-xs"
                    >
                      <option value="student">Student</option>
                      <option value="manager">Section Manager</option>
                      <option value="admin">Super Admin</option>
                    </select>
                  </td>
                  <td className="p-4">
                    {u.role === 'manager' ? (
                      <select
                        value={u.department?._id || ''}
                        onChange={(e) => handleUpdateUser(u._id, { department: e.target.value })}
                        className="cx-input py-1.5 text-xs"
                      >
                        {departments.map((d) => (
                          <option key={d._id} value={d._id}>
                            {d.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-xs text-muted">
                        {u.role === 'admin' ? 'All Departments' : 'Campus Wide'}
                      </span>
                    )}
                  </td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => handleUpdateUser(u._id, { isActive: !u.isActive })}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                        u.isActive
                          ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
                          : 'bg-rose-500/15 text-rose-500 border-rose-500/30'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Deactivated'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsersPage;
