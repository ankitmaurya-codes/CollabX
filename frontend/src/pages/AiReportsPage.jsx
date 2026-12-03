import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, RefreshCw, AlertTriangle, TrendingUp, Boxes, Vote } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';

const AiReportsPage = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadReport = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/ai/reports');
      setReport(data);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to generate AI analytics report.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 cx-card bg-card/60" />
        <div className="grid md:grid-cols-2 gap-6">
          <div className="h-80 cx-card bg-card/60" />
          <div className="h-80 cx-card bg-card/60" />
        </div>
      </div>
    );
  }

  const metrics = report?.metrics || {};
  const totals = metrics.totals || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">AI Reports & Campus Analytics</h1>
          <p className="text-sm text-muted mt-1">
            Real-time database metrics paired with {report?.insightSource === 'gemini' ? 'Gemini AI' : 'data-driven'} natural-language insights.
          </p>
        </div>
        <button type="button" onClick={loadReport} className="cx-btn-secondary inline-flex items-center gap-2 self-start">
          <RefreshCw className="w-4 h-4" /> Refresh Report
        </button>
      </div>

      {/* Top KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Tracked Products" value={totals.products || 0} subtitle={`Across ${totals.departments || 8} departments`} icon={Boxes} accentColor="#3B82F6" />
        <StatCard title="Utilization Rate" value={`${totals.utilizationRate || 0}%`} subtitle={`${totals.availableUnits || 0} / ${totals.totalUnits || 0} units free`} icon={TrendingUp} accentColor="#10B981" />
        <StatCard title="Community Votes" value={totals.totalVotes || 0} subtitle={`${totals.totalRequests || 0} total requests`} icon={Vote} accentColor="#38BDF8" />
        <StatCard title="Low / Out Watch" value={(metrics.lowStockItems || []).length} subtitle="Items requiring restock" icon={AlertTriangle} accentColor="#F59E0B" />
      </div>

      {/* Natural Language AI Insights */}
      <div className="cx-card p-6 border-primary/30 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-base font-bold">
            <Sparkles className="w-5 h-5 text-secondary" />
            <span>Executive Campus Insights</span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-primary/15 text-primary">
            {report?.insightSource === 'gemini' ? 'Powered by Gemini AI' : 'Database Analytics Engine'}
          </span>
        </div>
        <div className="text-sm text-maintext whitespace-pre-line leading-relaxed">
          {report?.insights}
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 cx-card p-5 space-y-4">
          <h2 className="text-base font-bold">Department Capacity & Utilization</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.departmentStats || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                <XAxis dataKey="shortName" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0C1528',
                    border: '1px solid #1E2E4A',
                    borderRadius: '12px',
                    color: '#F8FAFC',
                  }}
                />
                <Bar dataKey="availableQuantity" name="Available Units" fill="#10B981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="utilizedQuantity" name="In Use / Issued" fill="#3B82F6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="cx-card p-5 space-y-4">
          <h2 className="text-base font-bold">Inventory Health Status</h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={metrics.statusDistribution || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {(metrics.statusDistribution || []).map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0C1528',
                    border: '1px solid #1E2E4A',
                    borderRadius: '12px',
                    color: '#F8FAFC',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {(metrics.statusDistribution || []).map((s) => (
              <div key={s.name} className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-elevated">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                  {s.name}
                </span>
                <strong>{s.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Department Demand & Low Stock Lists */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="cx-card p-5 space-y-3">
          <h2 className="text-base font-bold">Low Stock & Out-of-Stock Alerts</h2>
          <div className="space-y-2">
            {(metrics.lowStockItems || []).map((item) => (
              <Link
                key={item._id}
                to={`/products/${item._id}`}
                className="p-3 rounded-xl bg-elevated border border-subtle hover:border-primary flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{item.name}</p>
                  <p className="text-xs text-muted">
                    {item.departmentName} • {item.availableQuantity}/{item.totalQuantity} units
                  </p>
                </div>
                <StatusBadge status={item.status} />
              </Link>
            ))}
            {!metrics.lowStockItems?.length && <p className="text-sm text-muted">No low-stock items detected.</p>}
          </div>
        </div>

        <div className="cx-card p-5 space-y-3">
          <h2 className="text-base font-bold">Most Demanded Community Requests</h2>
          <div className="space-y-2">
            {(metrics.topRequests || []).map((reqItem) => (
              <div
                key={reqItem._id}
                className="p-3 rounded-xl bg-elevated border border-subtle flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{reqItem.title}</p>
                  <p className="text-xs text-muted">
                    {reqItem.departmentName} • {reqItem.votesCount} vote(s)
                  </p>
                </div>
                <StatusBadge status={reqItem.status} />
              </div>
            ))}
            {!metrics.topRequests?.length && <p className="text-sm text-muted">No requests logged yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AiReportsPage;
