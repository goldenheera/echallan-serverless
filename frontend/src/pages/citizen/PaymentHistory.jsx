import React, { useCallback, useEffect, useState } from 'react';
import { Download, Printer, Receipt, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import { paymentService } from '../../services/paymentService';
import { extractErrorMessage } from '../../services/api';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';

const PaymentHistory = () => {
  const [payments, setPayments] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('ALL');
  const [page, setPage] = useState(1);

  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [loadingReceipt, setLoadingReceipt] = useState(false);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const data = await paymentService.getPayments({
        search,
        paymentMethod,
        page,
        limit: 10,
      });
      setPayments(data.payments || []);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to fetch payment history'));
    } finally {
      setLoading(false);
    }
  }, [search, paymentMethod, page]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const openReceipt = async (transactionId) => {
    setLoadingReceipt(true);
    try {
      const data = await paymentService.getReceipt(transactionId);
      setSelectedReceipt(data.receipt);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to load payment receipt'));
    } finally {
      setLoadingReceipt(false);
    }
  };

  const downloadReceiptFile = (receipt) => {
    const content = [
      '========================================================',
      `   ${receipt.portalName}`,
      `   Receipt No: ${receipt.receiptNumber}`,
      '========================================================',
      `Transaction ID  : ${receipt.transactionId}`,
      `Transaction Date: ${formatDateTime(receipt.transactionDate)}`,
      `Payment Method  : ${receipt.paymentMethod}`,
      `Payment Status  : ${receipt.paymentStatus}`,
      `Amount Paid     : ${formatCurrency(receipt.amountPaid)}`,
      '--------------------------------------------------------',
      `Payer Name      : ${receipt.payer?.name || 'Citizen'}`,
      `Challan ID      : ${receipt.challan?.challanId || '-'}`,
      `Vehicle Number  : ${receipt.challan?.vehicleNumber || '-'}`,
      `Violation       : ${receipt.challan?.violationType || '-'}`,
      `Location        : ${receipt.challan?.location || '-'}`,
      '--------------------------------------------------------',
      receipt.disclaimer,
      '========================================================',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${receipt.receiptNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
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
      key: 'vehicle',
      header: 'Vehicle & Violation',
      render: (row) => (
        <div>
          <p className="font-mono text-xs font-semibold text-slate-800">
            {row.challanId?.vehicleNumber || '—'}
          </p>
          <p className="text-xs text-slate-500">
            {row.challanId?.violationType || 'Traffic Violation'}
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
      header: 'Date',
      render: (row) => formatDate(row.transactionDate),
    },
    {
      key: 'paymentStatus',
      header: 'Status',
      render: (row) => <StatusBadge status={row.paymentStatus} />,
    },
    {
      key: 'receipt',
      header: 'Receipt',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          onClick={() => openReceipt(row.transactionId)}
          disabled={loadingReceipt}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          <Receipt className="h-3.5 w-3.5 text-gov-blue" />
          Receipt
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by Transaction ID or Challan ID..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-gov-blue focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <select
          value={paymentMethod}
          onChange={(e) => {
            setPaymentMethod(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-gov-blue focus:outline-none"
        >
          <option value="ALL">All Methods</option>
          <option value="UPI">UPI</option>
          <option value="CREDIT_CARD">Credit Card</option>
          <option value="DEBIT_CARD">Debit Card</option>
          <option value="NET_BANKING">Net Banking</option>
          <option value="SIMULATED_GATEWAY">Simulated Gateway</option>
        </select>
      </div>

      <DataTable
        columns={columns}
        data={payments}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
        emptyTitle="No payment transactions found"
        emptyDescription="Simulated fine payments you complete will appear here with downloadable receipts."
      />

      {/* Printable Receipt Modal */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="no-print flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-gov-navy">
                Digital Payment Receipt
              </h3>
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <div className="rounded-xl bg-gov-navy p-4 text-white">
                <p className="text-xs uppercase tracking-wider text-blue-200">
                  {selectedReceipt.receiptNumber}
                </p>
                <p className="mt-1 text-2xl font-extrabold">
                  {formatCurrency(selectedReceipt.amountPaid)}
                </p>
                <p className="mt-0.5 text-xs text-emerald-300">
                  Status: {selectedReceipt.paymentStatus} (Simulated)
                </p>
              </div>

              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Transaction ID</span>
                  <span className="font-mono font-bold text-slate-900">
                    {selectedReceipt.transactionId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Date &amp; Time</span>
                  <span className="font-medium text-slate-800">
                    {formatDateTime(selectedReceipt.transactionDate)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment Method</span>
                  <span className="font-medium text-slate-800">
                    {selectedReceipt.paymentMethod?.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Challan ID</span>
                  <span className="font-mono font-semibold text-gov-blue">
                    {selectedReceipt.challan?.challanId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Vehicle Number</span>
                  <span className="font-mono font-semibold text-slate-800">
                    {selectedReceipt.challan?.vehicleNumber}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Violation</span>
                  <span className="font-medium text-slate-800">
                    {selectedReceipt.challan?.violationType}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payer</span>
                  <span className="font-medium text-slate-800">
                    {selectedReceipt.payer?.name}
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-amber-700">{selectedReceipt.disclaimer}</p>
            </div>

            <div className="no-print mt-5 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => downloadReceiptFile(selectedReceipt)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-4 w-4" />
                Download
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gov-blue px-4 py-2 text-xs font-semibold text-white hover:bg-gov-royal"
              >
                <Printer className="h-4 w-4" />
                Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentHistory;
