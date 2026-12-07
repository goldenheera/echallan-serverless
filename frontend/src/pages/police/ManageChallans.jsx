import React, { useCallback, useEffect, useState } from 'react';
import { Edit3, Loader2, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import { challanService } from '../../services/challanService';
import { extractErrorMessage } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';

const ManageChallans = () => {
  const [challans, setChallans] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [mineOnly, setMineOnly] = useState(false);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchChallans = useCallback(async () => {
    setLoading(true);
    try {
      const data = await challanService.getChallans({
        search,
        status,
        mineOnly: mineOnly ? 'true' : 'false',
        sortBy,
        sortOrder,
        page,
        limit: 10,
      });
      setChallans(data.challans || []);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to fetch challan records'));
    } finally {
      setLoading(false);
    }
  }, [search, status, mineOnly, sortBy, sortOrder, page]);

  useEffect(() => {
    fetchChallans();
  }, [fetchChallans]);

  const handleSort = (key) => {
    if (sortBy === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortOrder('desc');
    }
    setPage(1);
  };

  const openEditModal = (challan) => {
    setEditing({
      challanId: challan.challanId,
      ownerName: challan.ownerName,
      location: challan.location,
      fineAmount: challan.fineAmount,
      description: challan.description,
      remarks: challan.remarks || '',
      status: challan.status,
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editing) return;

    setSaving(true);
    try {
      await challanService.updateChallan(editing.challanId, {
        ownerName: editing.ownerName,
        location: editing.location,
        fineAmount: Number(editing.fineAmount),
        description: editing.description,
        remarks: editing.remarks,
      });

      if (editing.status === 'PENDING' || editing.status === 'DISPUTED') {
        await challanService.updateChallanStatus(editing.challanId, {
          status: editing.status,
          remarks: editing.remarks,
        });
      }

      toast.success(`Challan ${editing.challanId} updated`);
      setEditing(null);
      fetchChallans();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update challan'));
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'challanId',
      header: 'Challan ID',
      sortable: true,
      render: (row) => (
        <span className="font-mono text-xs font-bold text-gov-navy">
          {row.challanId}
        </span>
      ),
    },
    {
      key: 'vehicleNumber',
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
      key: 'violationType',
      header: 'Violation & Location',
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
      header: 'Payment Status',
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) =>
        row.status !== 'PAID' ? (
          <button
            type="button"
            onClick={() => openEditModal(row)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <Edit3 className="h-3.5 w-3.5 text-gov-blue" />
            Update
          </button>
        ) : (
          <span className="text-xs font-medium text-slate-400">Locked (Paid)</span>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by Challan ID, vehicle number, owner, or location..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-gov-blue focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={mineOnly}
              onChange={(e) => {
                setMineOnly(e.target.checked);
                setPage(1);
              }}
              className="h-4 w-4 rounded border-slate-300 text-gov-blue"
            />
            Issued by me only
          </label>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">PENDING</option>
            <option value="PAID">PAID</option>
            <option value="DISPUTED">DISPUTED</option>
          </select>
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
      />

      {/* Edit Eligible Challan Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-gov-navy">
                Update Challan {editing.challanId}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Owner Name
                  </label>
                  <input
                    type="text"
                    value={editing.ownerName}
                    onChange={(e) =>
                      setEditing({ ...editing, ownerName: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Fine Amount (INR Demo)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={editing.fineAmount}
                    onChange={(e) =>
                      setEditing({ ...editing, fineAmount: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Location
                </label>
                <input
                  type="text"
                  value={editing.location}
                  onChange={(e) =>
                    setEditing({ ...editing, location: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editing.description}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Status
                  </label>
                  <select
                    value={editing.status}
                    onChange={(e) =>
                      setEditing({ ...editing, status: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="DISPUTED">DISPUTED</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Remarks
                  </label>
                  <input
                    type="text"
                    value={editing.remarks}
                    onChange={(e) =>
                      setEditing({ ...editing, remarks: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gov-blue px-4 py-2 text-xs font-semibold text-white hover:bg-gov-royal disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Save Updates
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageChallans;
