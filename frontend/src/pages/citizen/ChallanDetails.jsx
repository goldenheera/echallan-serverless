import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Download,
  Loader2,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import StatusBadge from '../../components/StatusBadge';
import { challanService } from '../../services/challanService';
import { paymentService } from '../../services/paymentService';
import { extractErrorMessage } from '../../services/api';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';

const PAYMENT_METHODS = [
  { id: 'UPI', label: 'Simulated UPI' },
  { id: 'CREDIT_CARD', label: 'Simulated Credit Card' },
  { id: 'DEBIT_CARD', label: 'Simulated Debit Card' },
  { id: 'NET_BANKING', label: 'Simulated Net Banking' },
  { id: 'SIMULATED_GATEWAY', label: 'Portal Quick Pay' },
];

const ChallanDetails = () => {
  const { id } = useParams();
  const [challan, setChallan] = useState(null);
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);

  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [paying, setPaying] = useState(false);

  const [disputeMode, setDisputeMode] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');
  const [disputing, setDisputing] = useState(false);

  const loadDetails = useCallback(async () => {
    setLoading(true);
    try {
      const data = await challanService.getChallanById(id);
      setChallan(data.challan);
      setPayment(data.payment);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load challan details'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handleSimulatedPayment = async (e) => {
    e.preventDefault();
    setPaying(true);
    try {
      const res = await paymentService.simulatePayment({
        challanId: challan.challanId,
        paymentMethod,
      });
      toast.success(res.message || 'Simulated payment successful!');
      setChallan(res.data.challan);
      setPayment(res.data.payment);
      await loadDetails();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Payment simulation failed'));
    } finally {
      setPaying(false);
    }
  };

  const handleDisputeSubmit = async (e) => {
    e.preventDefault();
    if (disputeReason.trim().length < 5) {
      toast.error('Please enter a brief dispute reason (min 5 characters)');
      return;
    }
    setDisputing(true);
    try {
      await challanService.updateChallanStatus(challan.challanId, {
        status: 'DISPUTED',
        remarks: `Citizen Dispute: ${disputeReason.trim()}`,
      });
      toast.success('Challan flagged as DISPUTED for review');
      setDisputeMode(false);
      setDisputeReason('');
      await loadDetails();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to submit dispute'));
    } finally {
      setDisputing(false);
    }
  };

  const handleDownloadReceipt = () => {
    if (!payment || !challan) return;
    const text = [
      '========================================================',
      '   E-CHALLAN SMART TRAFFIC PORTAL - PAYMENT RECEIPT     ',
      '   (SIMULATED DEMONSTRATION RECEIPT - NOT OFFICIAL)     ',
      '========================================================',
      `Transaction ID   : ${payment.transactionId}`,
      `Payment Status   : ${payment.paymentStatus}`,
      `Payment Date     : ${formatDateTime(payment.transactionDate)}`,
      `Payment Method   : ${payment.paymentMethod}`,
      `Amount Paid      : ${formatCurrency(payment.amount)}`,
      '--------------------------------------------------------',
      `Challan ID       : ${challan.challanId}`,
      `Vehicle Number   : ${challan.vehicleNumber}`,
      `Owner Name       : ${challan.ownerName}`,
      `Violation Type   : ${challan.violationType}`,
      `Location         : ${challan.location}`,
      `Violation Date   : ${formatDate(challan.violationDate)}`,
      '========================================================',
    ].join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Receipt-${payment.transactionId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gov-blue" />
      </div>
    );
  }

  if (!challan) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm font-semibold text-slate-700">Challan record not found.</p>
        <Link
          to="/citizen/challans"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-gov-blue hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Challans
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="no-print flex items-center justify-between">
        <Link
          to="/citizen/challans"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-gov-navy"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Challans
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Challan Details Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Challan Reference Number
              </p>
              <h2 className="mt-1 font-mono text-2xl font-extrabold text-gov-navy">
                {challan.challanId}
              </h2>
            </div>
            <StatusBadge status={challan.status} />
          </div>

          <dl className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase text-slate-400">
                Vehicle Registration
              </dt>
              <dd className="mt-1 font-mono text-base font-bold text-slate-900">
                {challan.vehicleNumber}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-slate-400">
                Vehicle Owner Name
              </dt>
              <dd className="mt-1 text-base font-semibold text-slate-900">
                {challan.ownerName}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-slate-400">
                Violation Type
              </dt>
              <dd className="mt-1 text-sm font-bold text-gov-blue">
                {challan.violationType}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-slate-400">
                Sample Fine Amount (Demo)
              </dt>
              <dd className="mt-1 text-xl font-extrabold text-slate-900">
                {formatCurrency(challan.fineAmount)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-slate-400">
                Violation Location
              </dt>
              <dd className="mt-1 text-sm text-slate-800">{challan.location}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-slate-400">
                Violation Date
              </dt>
              <dd className="mt-1 text-sm text-slate-800">
                {formatDateTime(challan.violationDate)}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-semibold uppercase text-slate-400">
                Violation Description
              </dt>
              <dd className="mt-1 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                {challan.description}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-slate-400">
                Issued By Officer
              </dt>
              <dd className="mt-1 text-sm text-slate-800">
                {challan.createdBy?.name || 'Traffic Enforcement Officer'}
                {challan.createdBy?.badgeNumber && (
                  <span className="ml-2 font-mono text-xs text-slate-500">
                    ({challan.createdBy.badgeNumber})
                  </span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase text-slate-400">Remarks</dt>
              <dd className="mt-1 text-sm text-slate-700">
                {challan.remarks || 'No additional remarks'}
              </dd>
            </div>
          </dl>

          {challan.status === 'PENDING' && (
            <div className="no-print mt-6 border-t border-slate-100 pt-5">
              {!disputeMode ? (
                <button
                  type="button"
                  onClick={() => setDisputeMode(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 hover:underline"
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Dispute this challan
                </button>
              ) : (
                <form onSubmit={handleDisputeSubmit} className="space-y-3 rounded-xl border border-rose-200 bg-rose-50/50 p-4">
                  <p className="text-xs font-bold text-rose-900">
                    Submit Challan Dispute Remark
                  </p>
                  <textarea
                    rows={2}
                    value={disputeReason}
                    onChange={(e) => setDisputeReason(e.target.value)}
                    placeholder="Explain why this challan is being disputed..."
                    className="w-full rounded-lg border border-rose-200 bg-white p-2.5 text-sm focus:border-rose-400 focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      disabled={disputing}
                      className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                    >
                      {disputing ? 'Submitting...' : 'Confirm Dispute'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDisputeMode(false)}
                      className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Right Panel: Simulated Payment OR Official Receipt */}
        <div className="space-y-4">
          {challan.status === 'PAID' && payment ? (
            <div className="rounded-xl border-2 border-emerald-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="h-6 w-6" />
                <h3 className="text-base font-bold">Payment Settled</h3>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Official Simulated Payment Receipt
              </p>

              <div className="mt-4 space-y-2.5 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Transaction ID</span>
                  <span className="font-mono font-bold text-slate-900">
                    {payment.transactionId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Challan ID</span>
                  <span className="font-mono font-semibold text-slate-800">
                    {challan.challanId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Method</span>
                  <span className="font-semibold text-slate-800">
                    {payment.paymentMethod.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Paid On</span>
                  <span className="font-medium text-slate-800">
                    {formatDateTime(payment.transactionDate)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2">
                  <span className="font-semibold text-slate-700">Amount Paid</span>
                  <span className="text-sm font-extrabold text-emerald-700">
                    {formatCurrency(payment.amount)}
                  </span>
                </div>
              </div>

              <div className="no-print mt-4 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gov-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-gov-royal"
                >
                  <Printer className="h-4 w-4" />
                  Print Receipt
                </button>
                <button
                  type="button"
                  onClick={handleDownloadReceipt}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-4 w-4" />
                  Download Receipt (.txt)
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSimulatedPayment}
              className="no-print rounded-xl border border-blue-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center gap-2 text-gov-navy">
                <ShieldCheck className="h-5 w-5 text-gov-blue" />
                <h3 className="text-base font-bold">Simulated Fine Payment</h3>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                No real money is charged. Payment updates challan status to PAID and
                generates an instant receipt.
              </p>

              <div className="mt-4 rounded-xl bg-blue-50 p-4">
                <p className="text-xs font-medium text-blue-800">Payable Amount (Demo)</p>
                <p className="mt-1 text-2xl font-extrabold text-gov-navy">
                  {formatCurrency(challan.fineAmount)}
                </p>
              </div>

              <div className="mt-4">
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Select Simulated Method
                </label>
                <div className="mt-2 space-y-2">
                  {PAYMENT_METHODS.map((m) => (
                    <label
                      key={m.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 text-sm transition ${
                        paymentMethod === m.id
                          ? 'border-gov-blue bg-blue-50/70 font-semibold text-gov-navy'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={m.id}
                        checked={paymentMethod === m.id}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="text-gov-blue"
                      />
                      <span>{m.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={paying}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gov-blue px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-gov-royal disabled:opacity-60"
              >
                {paying ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing Simulation...
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" />
                    Pay {formatCurrency(challan.fineAmount)} (Simulated)
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChallanDetails;
