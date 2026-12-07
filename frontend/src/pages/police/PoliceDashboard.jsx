import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Car,
  CheckCircle2,
  ClipboardList,
  FilePlus2,
  IndianRupee,
  Loader2,
  Search,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardCard from '../../components/DashboardCard';
import StatusBadge from '../../components/StatusBadge';
import { challanService } from '../../services/challanService';
import { extractErrorMessage } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';

const PoliceDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [vehicleQuery, setVehicleQuery] = useState('');
  const [vehicleResult, setVehicleResult] = useState(null);
  const [searchingVehicle, setSearchingVehicle] = useState(false);

  const [citizenQuery, setCitizenQuery] = useState('');
  const [citizens, setCitizens] = useState([]);
  const [searchingCitizen, setSearchingCitizen] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await challanService.getPoliceDashboard();
        setData(res);
      } catch (err) {
        toast.error(extractErrorMessage(err, 'Failed to load police dashboard'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleVehicleLookup = async (e) => {
    e.preventDefault();
    if (vehicleQuery.trim().length < 4) {
      toast.error('Enter at least 4 characters for vehicle number');
      return;
    }
    setSearchingVehicle(true);
    try {
      const res = await challanService.searchByVehicle(vehicleQuery);
      setVehicleResult(res);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Vehicle lookup failed'));
    } finally {
      setSearchingVehicle(false);
    }
  };

  const handleCitizenSearch = async (e) => {
    e.preventDefault();
    setSearchingCitizen(true);
    try {
      const res = await challanService.searchCitizens(citizenQuery);
      setCitizens(res.citizens || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Citizen search failed'));
    } finally {
      setSearchingCitizen(false);
    }
  };

  const stats = data?.stats || {};
  const recentChallans = data?.recentChallans || [];

  return (
    <div className="space-y-6">
      {/* Header Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-gov-navy">
            Traffic Enforcement Operations
          </h2>
          <p className="text-xs text-slate-500">
            You have issued <span className="font-bold text-slate-800">{stats.myTotalChallans ?? 0}</span>{' '}
            challan(s) personally ({stats.myPendingChallans ?? 0} pending,{' '}
            {stats.myPaidChallans ?? 0} paid).
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/police/create"
            className="inline-flex items-center gap-2 rounded-xl bg-gov-blue px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-gov-royal"
          >
            <FilePlus2 className="h-4 w-4" />
            Issue New Challan
          </Link>
          <Link
            to="/police/challans"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ClipboardList className="h-4 w-4" />
            Manage All Records
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard
          title="Total Challans Created"
          value={stats.totalChallans ?? 0}
          subtitle={`${stats.myTotalChallans ?? 0} issued by you`}
          icon={ClipboardList}
          tone="blue"
          loading={loading}
        />
        <DashboardCard
          title="Pending Challans"
          value={stats.pendingChallans ?? 0}
          subtitle={`${stats.disputedChallans ?? 0} disputed`}
          icon={AlertCircle}
          tone="amber"
          loading={loading}
        />
        <DashboardCard
          title="Paid Challans"
          value={stats.paidChallans ?? 0}
          subtitle="Settled via portal"
          icon={CheckCircle2}
          tone="emerald"
          loading={loading}
        />
        <DashboardCard
          title="Total Fines Issued"
          value={formatCurrency(stats.totalFineIssued)}
          subtitle="Demonstration amounts"
          icon={IndianRupee}
          tone="indigo"
          loading={loading}
        />
      </div>

      {/* Vehicle & Citizen Lookup Tools */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Search Vehicles */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Car className="h-5 w-5 text-gov-blue" />
            <h3 className="text-base font-bold text-gov-navy">Quick Vehicle Lookup</h3>
          </div>
          <form onSubmit={handleVehicleLookup} className="mt-4 flex gap-2">
            <input
              type="text"
              value={vehicleQuery}
              onChange={(e) => setVehicleQuery(e.target.value.toUpperCase())}
              placeholder="Vehicle Reg No (e.g. DL01AB1234)"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase focus:border-gov-blue focus:outline-none"
            />
            <button
              type="submit"
              disabled={searchingVehicle}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gov-navy px-4 py-2 text-xs font-semibold text-white hover:bg-gov-royal disabled:opacity-60"
            >
              {searchingVehicle ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              Check
            </button>
          </form>

          {vehicleResult && (
            <div className="mt-4 space-y-2">
              <p className="text-xs font-semibold text-slate-600">
                Found {vehicleResult.challans.length} challan(s) for{' '}
                <span className="font-mono text-gov-navy">
                  {vehicleResult.vehicleNumber}
                </span>
              </p>
              <div className="max-h-52 space-y-2 overflow-y-auto">
                {vehicleResult.challans.map((c) => (
                  <div
                    key={c._id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-mono font-bold text-gov-navy">
                        {c.challanId}
                      </span>{' '}
                      &bull; {c.violationType}
                      <p className="text-slate-500">
                        {c.ownerName} &bull; {formatDate(c.violationDate)}
                      </p>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={c.status} />
                      <p className="mt-1 font-bold text-slate-900">
                        {formatCurrency(c.fineAmount)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Search Citizens */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Users className="h-5 w-5 text-gov-blue" />
            <h3 className="text-base font-bold text-gov-navy">Search Registered Citizens</h3>
          </div>
          <form onSubmit={handleCitizenSearch} className="mt-4 flex gap-2">
            <input
              type="text"
              value={citizenQuery}
              onChange={(e) => setCitizenQuery(e.target.value)}
              placeholder="Search by citizen name, email, mobile, or vehicle..."
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-gov-blue focus:outline-none"
            />
            <button
              type="submit"
              disabled={searchingCitizen}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gov-navy px-4 py-2 text-xs font-semibold text-white hover:bg-gov-royal disabled:opacity-60"
            >
              {searchingCitizen ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              Search
            </button>
          </form>

          {citizens.length > 0 && (
            <div className="mt-4 max-h-52 space-y-2 overflow-y-auto">
              {citizens.map((cit) => (
                <div
                  key={cit._id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{cit.name}</p>
                    <p className="text-slate-500">
                      {cit.email} &bull; {cit.mobile}
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-end gap-1">
                    {(cit.vehicleNumbers || []).map((v) => (
                      <span
                        key={v}
                        className="rounded bg-blue-100 px-2 py-0.5 font-mono font-semibold text-gov-navy"
                      >
                        {v}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Challan Activity */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-base font-bold text-gov-navy">Recent Challan Activity</h3>
          <Link
            to="/police/challans"
            className="text-xs font-semibold text-gov-blue hover:underline"
          >
            View All &rarr;
          </Link>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Challan ID</th>
                <th className="px-4 py-3">Vehicle &amp; Owner</th>
                <th className="px-4 py-3">Violation</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Fine</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentChallans.map((c) => (
                <tr key={c._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs font-bold text-gov-navy">
                    {c.challanId}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs font-semibold text-slate-800">
                      {c.vehicleNumber}
                    </span>
                    <p className="text-xs text-slate-500">{c.ownerName}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{c.violationType}</p>
                    <p className="text-xs text-slate-500">{c.location}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {formatDate(c.violationDate)}
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-900">
                    {formatCurrency(c.fineAmount)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={c.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PoliceDashboard;
