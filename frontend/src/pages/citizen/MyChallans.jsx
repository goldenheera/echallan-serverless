import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Eye, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import { challanService } from '../../services/challanService';
import { extractErrorMessage } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';

const MyChallans = () => {
  const [challans, setChallans] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const fetchChallans = useCallback(async () => {
    setLoading(true);
    try {
      const data = await challanService.getChallans({
        search,
        status,
        sortBy,
        sortOrder,
        page,
        limit: 10,
      });
      setChallans(data.challans || []);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load your challans'));
    } finally {
      setLoading(false);
    }
  }, [search, status, sortBy, sortOrder, page]);

  useEffect(() => {
    fetchChallans();
  }, [fetchChallans]);

  const handleSort = (columnKey) => {
    if (sortBy === columnKey) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(columnKey);
      setSortOrder('desc');
    }
    setPage(1);
  };

  const columns = [
    {
      key: 'challanId',
      header: 'Challan ID',
      sortable: true,
      render: (row) => (
        <Link
          to={`/citizen/challans/${row.challanId}`}
          className="font-mono text-xs font-bold text-gov-blue hover:underline"
        >
          {row.challanId}
        </Link>
      ),
    },
    {
      key: 'vehicleNumber',
      header: 'Vehicle',
      render: (row) => (
        <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800">
          {row.vehicleNumber}
        </span>
      ),
    },
    {
      key: 'violationType',
      header: 'Violation',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.violationType}</p>
          <p className="text-xs text-slate-500">{row.location}</p>
        </div>
      ),
    },
    {
      key: 'violationDate',
      header: 'Date',
      sortable: true,
      render: (row) => formatDate(row.violationDate),
    },
    {
      key: 'fineAmount',
      header: 'Fine (Demo)',
      sortable: true,
      render: (row) => (
        <span className="font-bold text-slate-900">{formatCurrency(row.fineAmount)}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center gap-2">
          <Link
            to={`/citizen/challans/${row.challanId}`}
            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              row.status === 'PENDING'
                ? 'bg-gov-blue text-white hover:bg-gov-royal'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {row.status === 'PENDING' ? (
              <>
                <CreditCard className="h-3.5 w-3.5" />
                Pay / View
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                View Details
              </>
            )}
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by Challan ID, vehicle number, or location..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-gov-blue focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['ALL', 'PENDING', 'PAID', 'DISPUTED'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setStatus(s);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                status === s
                  ? 'bg-gov-navy text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <DataTable
        columns={columns}
        data={challans}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
        emptyTitle="No challans found"
        emptyDescription="No challan records match your current search or filter."
      />
    </div>
  );
};

export default MyChallans;
