import React, { useCallback, useEffect, useState } from 'react';
import { CreditCard, FileText, Search, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import { challanService } from '../../services/challanService';
import { paymentService } from '../../services/paymentService';
import { extractErrorMessage } from '../../services/api';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';

const ManageAllChallans = () => {
  const [activeTab, setActiveTab] = useState('CHALLANS');

  const [challans, setChallans] = useState([]);
  const [challanPagination, setChallanPagination] = useState(null);
  const [challanLoading, setChallanLoading] = useState(true);
  const [challanSearch, setChallanSearch] = useState('');
  const [challanStatus, setChallanStatus] = useState('ALL');
  const [challanPage, setChallanPage] = useState(1);

  const [payments, setPayments] = useState([]);
  const [paymentPagination, setPaymentPagination] = useState(null);
  const [paymentLoading, setPaymentLoading] = useState(true);
  const [paymentSearch, setPaymentSearch] = useState('');
  const [paymentPage, setPaymentPage] = useState(1);

  const fetchChallans = useCallback(async () => {
    setChallanLoading(true);
    try {
      const data = await challanService.getChallans({
        search: challanSearch,
        status: challanStatus,
        page: challanPage,
        limit: 10,
      });
      setChallans(data.challans || []);
      setChallanPagination(data.pagination);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load challans'));
    } finally {
      setChallanLoading(false);
    }
  }, [challanSearch, challanStatus, challanPage]);

  const fetchPayments = useCallback(async () => {
    setPaymentLoading(true);
    try {
      const data = await paymentService.getPayments({
        search: paymentSearch,
        page: paymentPage,
        limit: 10,
      });
      setPayments(data.payments || []);
      setPaymentPagination(data.pagination);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load payments'));
    } finally {
      setPaymentLoading(false);
    }
  }, [paymentSearch, paymentPage]);

  useEffect(() => {
    if (activeTab === 'CHALLANS') {
      fetchChallans();
    } else {
      fetchPayments();
    }
  }, [activeTab, fetchChallans, fetchPayments]);

  const handleResolveDispute = async (challanId, newStatus) => {
    try {
      await challanService.updateChallanStatus(challanId, {
        status: newStatus,
        remarks: `Admin reviewed and set status to ${newStatus}`,
      });
      toast.success(`Challan ${challanId} updated to ${newStatus}`);
      fetchChallans();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Status update failed'));
    }
  };

  const challanColumns = [
    {
      key: 'challanId',
      header: 'Challan ID',
      render: (row) => (
        <span className="font-mono text-xs font-bold text-gov-navy">
          {row.challanId}
        </span>
      ),
    },
    {
      key: 'vehicle',
      header: 'Vehicle & Owner',
      render: (row) => (
        <div>
          <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800">
            {row.vehicleNumber}
          </span>
          <p className="mt-1 text-xs text-slate-600">{row.ownerName}</p>
        </div>
      ),
    },
    {
      key: 'violation',
      header: 'Violation & Officer',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.violationType}</p>
          <p className="text-xs text-slate-500">
            By {row.createdBy?.name || 'Officer'} &bull; {row.location}
          </p>
        </div>
      ),
    },
    {
      key: 'violationDate',
      header: 'Date',
      render: (row) => formatDate(row.violationDate),
    },
    {
      key: 'fineAmount',
      header: 'Fine (Demo)',
      render: (row) => (
        <span className="font-bold text-slate-900">{formatCurrency(row.fineAmount)}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'Admin Review',
      align: 'right',
      render: (row) =>
        row.status === 'DISPUTED' ? (
          <button
            type="button"
            onClick={() => handleResolveDispute(row.challanId, 'PENDING')}
            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-gov-blue hover:bg-blue-100"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Mark Pending
          </button>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        ),
    },
  ];

  const paymentColumns = [
    {
      key: 'transactionId',
      header: 'Transaction ID',
      render: (row) => (
        <span className="font-mono text-xs font-bold text-gov-navy">
          {row.transactionId}
        </span>
      ),
    },
    {
      key: 'challanNumber',
      header: 'Challan ID',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-gov-blue">
          {row.challanNumber}
        </span>
      ),
    },
    {
      key: 'citizen',
      header: 'Citizen / Vehicle',
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-slate-800">
            {row.citizenId?.name || row.challanId?.ownerName || 'Citizen'}
          </p>
          <p className="font-mono text-[11px] text-slate-500">
            {row.challanId?.vehicleNumber || '—'}
          </p>
        </div>
      ),
    },
    {
      key: 'paymentMethod',
      header: 'Method',
      render: (row) => (
        <span className="text-xs font-medium text-slate-700">
          {row.paymentMethod?.replace('_', ' ')}
        </span>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (row) => (
        <span className="font-bold text-emerald-700">{formatCurrency(row.amount)}</span>
      ),
    },
    {
      key: 'transactionDate',
      header: 'Timestamp',
      render: (row) => formatDateTime(row.transactionDate),
    },
    {
      key: 'paymentStatus',
      header: 'Status',
      render: (row) => <StatusBadge status={row.paymentStatus} />,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('CHALLANS')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            activeTab === 'CHALLANS'
              ? 'bg-gov-navy text-white shadow-sm'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <FileText className="h-4 w-4" />
          All Challans
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('PAYMENTS')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            activeTab === 'PAYMENTS'
              ? 'bg-gov-navy text-white shadow-sm'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <CreditCard className="h-4 w-4" />
          All Simulated Payments
        </button>
      </div>

      {activeTab === 'CHALLANS' ? (
        <>
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={challanSearch}
                onChange={(e) => {
                  setChallanSearch(e.target.value);
                  setChallanPage(1);
                }}
                placeholder="Search all challans by ID, vehicle, owner, or location..."
                className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-gov-blue focus:outline-none"
              />
            </div>

            <select
              value={challanStatus}
              onChange={(e) => {
                setChallanStatus(e.target.value);
                setChallanPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">PENDING</option>
              <option value="PAID">PAID</option>
              <option value="DISPUTED">DISPUTED</option>
            </select>
          </div>

          <DataTable
            columns={challanColumns}
            data={challans}
            loading={challanLoading}
            pagination={challanPagination}
            onPageChange={setChallanPage}
          />
        </>
      ) : (
        <>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={paymentSearch}
                onChange={(e) => {
                  setPaymentSearch(e.target.value);
                  setPaymentPage(1);
                }}
                placeholder="Search by Transaction ID or Challan ID..."
                className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-gov-blue focus:outline-none"
              />
            </div>
          </div>

          <DataTable
            columns={paymentColumns}
            data={payments}
            loading={paymentLoading}
            pagination={paymentPagination}
            onPageChange={setPaymentPage}
          />
        </>
      )}
    </div>
  );
};

export default ManageAllChallans;
