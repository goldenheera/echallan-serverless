import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Car,
  CheckCircle2,
  CreditCard,
  FileText,
  IndianRupee,
  UserCog,
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardCard from '../../components/DashboardCard';
import StatusBadge from '../../components/StatusBadge';
import { challanService } from '../../services/challanService';
import { extractErrorMessage } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';

const CitizenDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const res = await challanService.getCitizenDashboard();
        setData(res);
      } catch (err) {
        toast.error(extractErrorMessage(err, 'Failed to load citizen dashboard'));
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const stats = data?.stats || {};
  const recentChallans = data?.recentChallans || [];
  const recentPayments = data?.recentPayments || [];
  const vehicles = data?.vehicles || [];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard
          title="Total Challans"
          value={stats.totalChallans ?? 0}
          subtitle="All recorded notices"
          icon={FileText}
          tone="blue"
          loading={loading}
        />
        <DashboardCard
          title="Pending Challans"
          value={stats.pendingChallans ?? 0}
          subtitle={`${formatCurrency(stats.pendingFineAmount)} due`}
          icon={AlertCircle}
          tone="amber"
          loading={loading}
        />
        <DashboardCard
          title="Paid Challans"
          value={stats.paidChallans ?? 0}
          subtitle={`${formatCurrency(stats.paidFineAmount)} settled`}
          icon={CheckCircle2}
          tone="emerald"
          loading={loading}
        />
        <DashboardCard
          title="Total Fine Amount"
          value={formatCurrency(stats.totalFineAmount)}
          subtitle="Cumulative fine value (Demo)"
          icon={IndianRupee}
          tone="indigo"
          loading={loading}
        />
      </div>

      {/* Quick Actions & Vehicle Info */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Registered Vehicles */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-gov-navy">My Registered Vehicles</h2>
            <Link
              to="/citizen/profile"
              className="text-xs font-semibold text-gov-blue hover:underline"
            >
              Manage Vehicles
            </Link>
          </div>

          {loading ? (
            <div className="mt-4 h-24 animate-pulse rounded-lg bg-slate-100" />
          ) : vehicles.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
              <Car className="mx-auto h-7 w-7 text-slate-400" />
              <p className="mt-2 text-sm font-semibold text-slate-700">
                No vehicles linked yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Add your vehicle registration number in your profile to sync challans.
              </p>
              <Link
                to="/citizen/profile"
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-gov-blue px-3.5 py-1.5 text-xs font-semibold text-white"
              >
                Add Vehicle
              </Link>
            </div>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {vehicles.map((v) => (
                <div
                  key={v.vehicleNumber}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-gov-blue">
                      <Car className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-mono text-sm font-bold text-gov-navy">
                        {v.vehicleNumber}
                      </p>
                      <p className="text-xs text-slate-500">
                        {v.totalChallans} total challan(s)
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-xs font-bold ${
                        v.pendingChallans > 0 ? 'text-amber-700' : 'text-emerald-700'
                      }`}
                    >
                      {v.pendingChallans > 0
                        ? `${v.pendingChallans} Pending`
                        : 'Clear'}
                    </p>
                    {v.pendingAmount > 0 && (
                      <p className="text-xs font-semibold text-slate-700">
                        {formatCurrency(v.pendingAmount)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="border-b border-slate-100 pb-3 text-base font-bold text-gov-navy">
            Quick Actions
          </h2>
          <div className="mt-4 space-y-2.5">
            <Link
              to="/citizen/challans"
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 transition hover:border-gov-blue hover:bg-blue-50/50"
            >
              <span className="flex items-center gap-2.5">
                <FileText className="h-4 w-4 text-gov-blue" />
                View All Challans
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>
            <Link
              to="/citizen/payments"
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 transition hover:border-gov-blue hover:bg-blue-50/50"
            >
              <span className="flex items-center gap-2.5">
                <CreditCard className="h-4 w-4 text-emerald-600" />
                Payment History &amp; Receipts
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>
            <Link
              to="/citizen/profile"
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 transition hover:border-gov-blue hover:bg-blue-50/50"
            >
              <span className="flex items-center gap-2.5">
                <UserCog className="h-4 w-4 text-indigo-600" />
                Update Profile &amp; Vehicles
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Challans & Recent Payments */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Challans */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-gov-navy">Recent Challans</h2>
            <Link
              to="/citizen/challans"
              className="text-xs font-semibold text-gov-blue hover:underline"
            >
              View All &rarr;
            </Link>
          </div>

          {loading ? (
            <div className="mt-4 space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-14 animate-pulse rounded-lg bg-slate-100" />
              ))}
            </div>
          ) : recentChallans.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No challans recorded for your account.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100">
              {recentChallans.map((c) => (
                <div
                  key={c._id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/citizen/challans/${c.challanId}`}
                        className="font-mono text-xs font-bold text-gov-blue hover:underline"
                      >
                        {c.challanId}
                      </Link>
                      <StatusBadge status={c.status} />
                    </div>
                    <p className="mt-1 truncate text-sm font-medium text-slate-800">
                      {c.violationType} &bull;{' '}
                      <span className="font-mono text-xs text-slate-600">
                        {c.vehicleNumber}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatDate(c.violationDate)} &bull; {c.location}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-bold text-slate-900">
                      {formatCurrency(c.fineAmount)}
                    </p>
                    <Link
                      to={`/citizen/challans/${c.challanId}`}
                      className="mt-1 inline-block text-xs font-semibold text-gov-blue hover:underline"
                    >
                      {c.status === 'PENDING' ? 'Pay Now' : 'Details'}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Payments */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-gov-navy">Recent Payments</h2>
            <Link
              to="/citizen/payments"
              className="text-xs font-semibold text-gov-blue hover:underline"
            >
              View All &rarr;
            </Link>
          </div>

          {loading ? (
            <div className="mt-4 space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-14 animate-pulse rounded-lg bg-slate-100" />
              ))}
            </div>
          ) : recentPayments.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No payment transactions recorded yet.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100">
              {recentPayments.map((p) => (
                <div
                  key={p._id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-800">
                        {p.transactionId}
                      </span>
                      <StatusBadge status={p.paymentStatus} />
                    </div>
                    <p className="mt-1 truncate text-xs text-slate-600">
                      Challan {p.challanNumber} &bull; {p.paymentMethod.replace('_', ' ')}
                    </p>
                    <p className="text-xs text-slate-400">
                      {formatDate(p.transactionDate)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-bold text-emerald-700">
                      {formatCurrency(p.amount)}
                    </p>
                    <Link
                      to={`/citizen/challans/${p.challanNumber}`}
                      className="mt-1 inline-block text-xs font-semibold text-gov-blue hover:underline"
                    >
                      View Receipt
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CitizenDashboard;
