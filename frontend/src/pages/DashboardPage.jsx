import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Boxes,
  Vote,
  Clock,
  ArrowLeftRight,
  AlertTriangle,
  XCircle,
  Users,
  Shield,
  ThumbsUp,
  Bot,
  Activity,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import DepartmentIcon from '../components/DepartmentIcon';
import SmartImage from '../components/SmartImage';

const DashboardPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/dashboard');
      setData(res.data);
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to load dashboard data.');
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-24 cx-card bg-card/60" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 cx-card bg-card/60" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="cx-card p-8 text-center space-y-4">
        <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
        <h2 className="text-lg font-bold">Unable to load dashboard</h2>
        <p className="text-sm text-muted">{error}</p>
        <button type="button" onClick={loadDashboard} className="cx-btn-primary">
          Retry
        </button>
      </div>
    );
  }

  const stats = data?.stats || {};

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="cx-card cx-card-glass p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-secondary">
            CollabX Smart Campus • {user?.role === 'admin' ? 'Super Admin Console' : user?.role === 'manager' ? 'Section Manager Workspace' : 'Student Portal'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
            Welcome back, {user?.name}
          </h1>
          <p className="text-sm text-muted mt-1">
            {user?.role === 'manager' && data?.assignedDepartment
              ? `Managing ${data.assignedDepartment.name} (${data.assignedDepartment.code}) inventory, requests, and borrowing.`
              : user?.role === 'admin'
              ? 'Global visibility across all 8 campus departments, users, borrowing, and AI insights.'
              : 'Explore all 8 departments, borrow eligible equipment, or vote on new campus resources.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/campusbot" className="cx-btn-secondary inline-flex items-center gap-2">
            <Bot className="w-4 h-4 text-secondary" />
            Ask CampusBot
          </Link>
          {user?.role === 'student' ? (
            <Link to="/inventory" className="cx-btn-primary inline-flex items-center gap-2">
              Browse Resources <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <Link to="/inventory" className="cx-btn-primary inline-flex items-center gap-2">
              Manage Inventory <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>

      {/* STUDENT DASHBOARD */}
      {data?.role === 'student' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard title="Departments" value={stats.totalDepartments || 0} subtitle="Connected campus hubs" icon={Building2} accentColor="#3B82F6" />
            <StatCard title="Available Items" value={stats.availableResources || 0} subtitle={`Of ${stats.totalProducts || 0} total`} icon={Boxes} accentColor="#10B981" />
            <StatCard title="My Active Requests" value={stats.myActiveRequests || 0} subtitle="In progress or approved" icon={Vote} accentColor="#38BDF8" />
            <StatCard title="My Pending Requests" value={stats.myPendingRequests || 0} subtitle="Awaiting review" icon={Clock} accentColor="#F59E0B" />
            <StatCard title="Active Borrows" value={stats.activeBorrows || 0} subtitle="Checked out / pending" icon={ArrowLeftRight} accentColor="#8B5CF6" />
          </div>

          {/* Quick Department Navigation */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Quick Department Navigation</h2>
              <Link to="/departments" className="text-xs font-semibold text-primary hover:underline">
                View all departments
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              {(data.departments || []).map((dept) => (
                <Link
                  key={dept._id}
                  to={`/departments/${dept.slug}`}
                  className="cx-card p-3.5 flex flex-col items-center text-center gap-2 hover:border-primary transition-colors"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${dept.accentColor}20`, color: dept.accentColor }}
                  >
                    <DepartmentIcon name={dept.iconName} className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-semibold line-clamp-1">{dept.name}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Popular Products & My Borrowing / Requests */}
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 cx-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold">Popular Campus Resources</h2>
                <Link to="/inventory" className="text-xs font-semibold text-primary hover:underline">
                  Full Inventory
                </Link>
              </div>
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                {(data.popularItems || []).map((item) => (
                  <Link
                    key={item._id}
                    to={`/products/${item._id}`}
                    className="p-3 rounded-xl bg-elevated border border-subtle hover:border-primary transition-colors flex items-center gap-3"
                  >
                    <div className="w-12 h-12 rounded-lg bg-app overflow-hidden shrink-0">
                      <SmartImage src={item.image} alt={item.name} className="w-full h-full object-contain p-1" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{item.name}</p>
                      <p className="text-[11px] text-muted truncate">{item.department?.name}</p>
                      <p className="text-[11px] text-emerald-500 font-semibold">{item.availableQuantity} available</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="cx-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold">My Borrowing & Requests</h2>
                <Link to="/borrowing" className="text-xs font-semibold text-primary hover:underline">
                  View all
                </Link>
              </div>
              <div className="space-y-2.5">
                {(data.myBorrows || []).slice(0, 3).map((b) => (
                  <div key={b._id} className="p-3 rounded-xl bg-elevated border border-subtle flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{b.item?.name || 'Resource'}</p>
                      <p className="text-[11px] text-muted">{b.department?.name}</p>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                ))}
                {(data.myRequests || []).slice(0, 3).map((r) => (
                  <div key={r._id} className="p-3 rounded-xl bg-elevated border border-subtle flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{r.title}</p>
                      <p className="text-[11px] text-muted">{r.votesCount} votes</p>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>
                ))}
                {!data.myBorrows?.length && !data.myRequests?.length && (
                  <p className="text-sm text-muted">No active requests or borrows yet.</p>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* SECTION MANAGER DASHBOARD */}
      {data?.role === 'manager' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <StatCard title="Products" value={stats.totalProducts || 0} subtitle="In your department" icon={Boxes} accentColor="#3B82F6" />
            <StatCard title="Available Stock" value={stats.availableStock || 0} subtitle={`Of ${stats.totalUnits || 0} units`} icon={CheckCircle2} accentColor="#10B981" />
            <StatCard title="Low Stock" value={stats.lowStockCount || 0} subtitle="Needs restock" icon={AlertTriangle} accentColor="#F59E0B" />
            <StatCard title="Out of Stock" value={stats.outOfStockCount || 0} subtitle="Zero available" icon={XCircle} accentColor="#EF4444" />
            <StatCard title="Pending Requests" value={stats.pendingRequests || 0} subtitle="Community demand" icon={Vote} accentColor="#38BDF8" />
            <StatCard title="Pending Borrows" value={stats.pendingBorrows || 0} subtitle="Awaiting approval" icon={ArrowLeftRight} accentColor="#8B5CF6" />
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 cx-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold">Department Category Stock Distribution</h2>
                {data.assignedDepartment && (
                  <Link
                    to={`/departments/${data.assignedDepartment.slug}`}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Open {data.assignedDepartment.name}
                  </Link>
                )}
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.categoryChart || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                    <XAxis dataKey="category" stroke="#94A3B8" fontSize={12} />
                    <YAxis stroke="#94A3B8" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0C1528',
                        border: '1px solid #1E2E4A',
                        borderRadius: '12px',
                        color: '#F8FAFC',
                      }}
                    />
                    <Bar dataKey="totalUnits" name="Total Units" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="availableUnits" name="Available Units" fill="#10B981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="cx-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold">Low / Out-of-Stock Alerts</h2>
                <Link to="/inventory" className="text-xs font-semibold text-primary hover:underline">
                  Update Stock
                </Link>
              </div>
              <div className="space-y-2.5">
                {(data.lowStockItems || []).map((item) => (
                  <Link
                    key={item._id}
                    to={`/products/${item._id}`}
                    className="p-3 rounded-xl bg-elevated border border-subtle hover:border-primary flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{item.name}</p>
                      <p className="text-[11px] text-muted">{item.productId} • {item.availableQuantity}/{item.totalQuantity}</p>
                    </div>
                    <StatusBadge status={item.status} />
                  </Link>
                ))}
                {!data.lowStockItems?.length && (
                  <p className="text-sm text-muted">All items in your department are well stocked.</p>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* SUPER ADMIN DASHBOARD */}
      {data?.role === 'admin' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total Students" value={stats.totalStudents || 0} subtitle="Registered learners" icon={Users} accentColor="#3B82F6" />
            <StatCard title="Section Managers" value={stats.totalManagers || 0} subtitle="Department leads" icon={Shield} accentColor="#8B5CF6" />
            <StatCard title="Total Products" value={stats.totalProducts || 0} subtitle={`${stats.availableResources || 0} available status`} icon={Boxes} accentColor="#10B981" />
            <StatCard title="Active Borrowing" value={stats.activeBorrowing || 0} subtitle={`${stats.totalVotes || 0} community votes`} icon={ThumbsUp} accentColor="#F59E0B" />
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 cx-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold">Department-Wise Inventory Overview</h2>
                <Link to="/ai-reports" className="text-xs font-semibold text-primary hover:underline">
                  Full AI Analytics
                </Link>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.departmentBreakdown || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                    <YAxis stroke="#94A3B8" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0C1528',
                        border: '1px solid #1E2E4A',
                        borderRadius: '12px',
                        color: '#F8FAFC',
                      }}
                    />
                    <Bar dataKey="totalUnits" name="Total Units" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="availableUnits" name="Available Units" fill="#38BDF8" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="cx-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold">Most Requested Products</h2>
                <Link to="/requests" className="text-xs font-semibold text-primary hover:underline">
                  Manage
                </Link>
              </div>
              <div className="space-y-2.5">
                {(data.topRequests || []).map((reqItem) => (
                  <div key={reqItem._id} className="p-3 rounded-xl bg-elevated border border-subtle flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{reqItem.title}</p>
                      <p className="text-[11px] text-muted">
                        {reqItem.department?.name} • {reqItem.votesCount} votes
                      </p>
                    </div>
                    <StatusBadge status={reqItem.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Recent Campus Activity (All Roles) */}
      {data?.recentActivities?.length > 0 && (
        <div className="cx-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-secondary" />
            <h2 className="text-base font-bold">Recent Campus Activity</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {data.recentActivities.slice(0, 8).map((act) => (
              <div key={act._id} className="p-3 rounded-xl bg-elevated border border-subtle text-xs space-y-1">
                <p className="font-semibold text-maintext line-clamp-2">{act.details || act.action}</p>
                <p className="text-muted">
                  {act.actor?.name || 'System'} • {new Date(act.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
