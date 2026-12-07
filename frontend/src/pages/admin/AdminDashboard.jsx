import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  FileText,
  IndianRupee,
  Shield,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import toast from 'react-hot-toast';
import DashboardCard from '../../components/DashboardCard';
import StatusBadge from '../../components/StatusBadge';
import { challanService } from '../../services/challanService';
import { extractErrorMessage } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

const STATUS_COLORS = {
  PENDING: '#F59E0B',
  PAID: '#10B981',
  DISPUTED: '#EF4444',
};

const VIOLATION_COLORS = [
  '#1D4ED8',
  '#0F2A4A',
  '#0284C7',
  '#4F46E5',
  '#0D9488',
  '#D97706',
  '#DC2626',
  '#64748B',
];

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const res = await challanService.getAdminDashboard();
        setData(res);
      } catch (err) {
        toast.error(extractErrorMessage(err, 'Failed to load admin analytics'));
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const stats = data?.stats || {};
  const charts = data?.charts || {};
  const recentActivity = data?.recentActivity || [];

  return (
    <div className="space-y-6">
      {/* 6 Statistics Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <DashboardCard
          title="Registered Citizens"
          value={stats.totalCitizens ?? 0}
          subtitle="Active & inactive citizen accounts"
          icon={Users}
          tone="blue"
          loading={loading}
        />
        <DashboardCard
          title="Traffic Police Officers"
          value={stats.totalPoliceOfficers ?? 0}
          subtitle={`${stats.totalAdmins ?? 0} system administrator(s)`}
          icon={Shield}
          tone="indigo"
          loading={loading}
        />
        <DashboardCard
          title="Total Challans"
          value={stats.totalChallans ?? 0}
          subtitle={`${stats.disputedChallans ?? 0} disputed`}
          icon={FileText}
          tone="slate"
          loading={loading}
        />
        <DashboardCard
          title="Pending Challans"
          value={stats.pendingChallans ?? 0}
          subtitle="Awaiting settlement"
          icon={AlertCircle}
          tone="amber"
          loading={loading}
        />
        <DashboardCard
          title="Paid Challans"
          value={stats.paidChallans ?? 0}
          subtitle={`${stats.totalTransactions ?? 0} recorded transactions`}
          icon={CheckCircle2}
          tone="emerald"
          loading={loading}
        />
        <DashboardCard
          title="Total Simulated Revenue"
          value={formatCurrency(stats.totalSimulatedRevenue)}
          subtitle="Demo fine collections"
          icon={IndianRupee}
          tone="emerald"
          loading={loading}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Monthly Challan Statistics */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-gov-navy">
            Monthly Challan Statistics
          </h2>
          <p className="text-xs text-slate-500">
            Last 6 months breakdown of pending vs paid challans
          </p>
          <div className="mt-4 h-72 w-full">
            {loading ? (
              <div className="h-full animate-pulse rounded-lg bg-slate-100" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.monthlyChallans || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="paid" name="Paid" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar
                    dataKey="pending"
                    name="Pending"
                    fill="#F59E0B"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Monthly Payment Statistics */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-gov-navy">
            Monthly Simulated Payment Revenue
          </h2>
          <p className="text-xs text-slate-500">
            Monthly collection trend across settled challans (Demo INR)
          </p>
          <div className="mt-4 h-72 w-full">
            {loading ? (
              <div className="h-full animate-pulse rounded-lg bg-slate-100" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={charts.monthlyPayments || []}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1D4ED8" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#1D4ED8" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue (Demo)"
                    stroke="#1D4ED8"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#revGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Violation Category Distribution */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="text-base font-bold text-gov-navy">
            Violation Category Distribution
          </h2>
          <p className="text-xs text-slate-500">
            Number of issued challans across traffic violation categories
          </p>
          <div className="mt-4 h-72 w-full">
            {loading ? (
              <div className="h-full animate-pulse rounded-lg bg-slate-100" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={charts.violationDistribution || []}
                  layout="vertical"
                  margin={{ left: 20, right: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={150}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip />
                  <Bar dataKey="count" name="Challans" radius={[0, 4, 4, 0]}>
                    {(charts.violationDistribution || []).map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={VIOLATION_COLORS[idx % VIOLATION_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Pending vs Paid Pie Chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-gov-navy">
            Pending vs Paid Challans
          </h2>
          <p className="text-xs text-slate-500">Current settlement ratio</p>
          <div className="mt-4 h-72 w-full">
            {loading ? (
              <div className="h-full animate-pulse rounded-lg bg-slate-100" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={(charts.statusBreakdown || []).filter((s) => s.value > 0)}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="48%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                  >
                    {(charts.statusBreakdown || [])
                      .filter((s) => s.value > 0)
                      .map((entry) => (
                        <Cell
                          key={entry.status}
                          fill={STATUS_COLORS[entry.status] || '#64748B'}
                        />
                      ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Recent Application Activity */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-gov-blue" />
            <h2 className="text-base font-bold text-gov-navy">
              Recent Application Activity
            </h2>
          </div>
          <Link
            to="/admin/audit-logs"
            className="text-xs font-semibold text-gov-blue hover:underline"
          >
            Full Audit Trail &rarr;
          </Link>
        </div>

        <div className="mt-3 divide-y divide-slate-100">
          {recentActivity.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No recent activity logged yet.
            </p>
          ) : (
            recentActivity.map((log) => (
              <div
                key={log._id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-mono font-bold text-gov-navy">
                    {log.action}
                  </span>
                  <StatusBadge status={log.userRole} />
                  <span className="font-semibold text-slate-800">{log.userName}</span>
                  <span className="text-slate-500">
                    on {log.resource}
                    {log.resourceId ? ` (${log.resourceId})` : ''}
                  </span>
                </div>
                <span className="text-slate-400">{formatDateTime(log.timestamp)}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
