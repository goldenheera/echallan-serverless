import React, { useCallback, useEffect, useState } from 'react';
import { Eye, Search, ShieldCheck, X } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import { challanService } from '../../services/challanService';
import { extractErrorMessage } from '../../services/api';
import { formatDateTime } from '../../utils/formatters';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [distinctActions, setDistinctActions] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);

  const [userSearch, setUserSearch] = useState('');
  const [action, setAction] = useState('ALL');
  const [resource, setResource] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  const [selectedLog, setSelectedLog] = useState(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await challanService.getAuditLogs({
        userSearch,
        action,
        resource,
        startDate,
        endDate,
        page,
        limit: 15,
      });
      setLogs(data.logs || []);
      setDistinctActions(data.distinctActions || []);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load audit logs'));
    } finally {
      setLoading(false);
    }
  }, [userSearch, action, resource, startDate, endDate, page]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const resetFilters = () => {
    setUserSearch('');
    setAction('ALL');
    setResource('ALL');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  const columns = [
    {
      key: 'timestamp',
      header: 'Timestamp',
      render: (row) => (
        <span className="text-xs text-slate-600">{formatDateTime(row.timestamp)}</span>
      ),
    },
    {
      key: 'actor',
      header: 'User / Role',
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-slate-900">{row.userName}</p>
          <div className="mt-1">
            <StatusBadge status={row.userRole} />
          </div>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) => (
        <span className="rounded bg-blue-50 px-2 py-0.5 font-mono text-xs font-bold text-gov-navy">
          {row.action}
        </span>
      ),
    },
    {
      key: 'resource',
      header: 'Resource',
      render: (row) => (
        <div>
          <span className="text-xs font-semibold text-slate-700">{row.resource}</span>
          {row.resourceId && (
            <p className="font-mono text-[11px] text-slate-500">{row.resourceId}</p>
          )}
        </div>
      ),
    },
    {
      key: 'ipAddress',
      header: 'IP Address',
      render: (row) => (
        <span className="font-mono text-xs text-slate-500">{row.ipAddress || '—'}</span>
      ),
    },
    {
      key: 'details',
      header: 'Details',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          onClick={() => setSelectedLog(row)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          <Eye className="h-3.5 w-3.5 text-gov-blue" />
          Inspect
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs text-gov-navy">
        <ShieldCheck className="h-4 w-4 shrink-0 text-gov-blue" />
        <span>
          Audit Logging Service records security and workflow events independently of
          business modules (no passwords or JWT tokens are ever stored).
        </span>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={userSearch}
            onChange={(e) => {
              setUserSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by username or resource ID..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-gov-blue focus:outline-none"
          />
        </div>

        <select
          value={action}
          onChange={(e) => {
            setAction(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
        >
          <option value="ALL">All Actions</option>
          {distinctActions.map((act) => (
            <option key={act} value={act}>
              {act}
            </option>
          ))}
        </select>

        <select
          value={resource}
          onChange={(e) => {
            setResource(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
        >
          <option value="ALL">All Resources</option>
          <option value="AUTH">AUTH</option>
          <option value="CHALLAN">CHALLAN</option>
          <option value="PAYMENT">PAYMENT</option>
          <option value="USER">USER</option>
        </select>

        <input
          type="date"
          value={startDate}
          onChange={(e) => {
            setStartDate(e.target.value);
            setPage(1);
          }}
          aria-label="Start date"
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-700"
        />

        <div className="flex gap-2">
          <input
            type="date"
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              setPage(1);
            }}
            aria-label="End date"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-700"
          />
          <button
            type="button"
            onClick={resetFilters}
            className="shrink-0 rounded-lg border border-slate-300 px-2.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            Reset
          </button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={logs}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
      />

      {/* Detail Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-gov-navy">
                Audit Event Metadata
              </h3>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Action</span>
                <span className="font-mono font-bold text-gov-navy">
                  {selectedLog.action}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Actor</span>
                <span className="font-semibold text-slate-800">
                  {selectedLog.userName} ({selectedLog.userRole})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Resource</span>
                <span className="font-mono text-slate-800">
                  {selectedLog.resource} / {selectedLog.resourceId || '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Timestamp</span>
                <span className="text-slate-800">
                  {formatDateTime(selectedLog.timestamp)}
                </span>
              </div>
              <div className="pt-2">
                <span className="block font-semibold text-slate-700">
                  Sanitized Payload Details:
                </span>
                <pre className="mt-1.5 max-h-60 overflow-auto rounded-lg bg-slate-900 p-3 font-mono text-[11px] text-emerald-300">
                  {JSON.stringify(selectedLog.details || {}, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditLogs;
