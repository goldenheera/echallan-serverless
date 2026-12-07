import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileSearch,
  FileText,
  Lock,
  Receipt,
  Search,
  ShieldCheck,
  Car,
  Loader2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { challanService } from '../services/challanService';
import { extractErrorMessage } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { formatCurrency, formatDate } from '../utils/formatters';
import { useAuth, getDashboardPathForRole } from '../context/AuthContext';

const FAQS = [
  {
    q: 'How can I check pending traffic challans for my vehicle?',
    a: 'Enter your vehicle registration number (for example, DL01AB1234) in the search box above to view summary challan records. To view full details, dispute a challan, or pay online, sign in to your Citizen Portal account.',
  },
  {
    q: 'Are the fine amounts and payments on this portal real?',
    a: 'No. This is a demonstration e-governance software portal. All fine amounts, challan records, user accounts, and payment receipts are fictional and simulated locally.',
  },
  {
    q: 'How do I settle a pending challan and download a receipt?',
    a: 'Log in as a Citizen, open your Dashboard or My Challans page, select any PENDING challan, choose a simulated payment method (UPI, Card, or Net Banking), and immediately print or view your digital transaction receipt.',
  },
  {
    q: 'What happens if I believe a challan was issued in error?',
    a: 'From the Challan Details page inside your Citizen Dashboard, you can flag a pending challan as DISPUTED with a remark so Traffic Police or Administrators can review and update the record.',
  },
  {
    q: 'Can anyone register as a Traffic Police Officer or Administrator?',
    a: 'No. Public self-registration only creates Citizen accounts. Traffic Police and Administrator credentials must be provisioned securely by an existing system Administrator.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Violation Recorded',
    description:
      'Traffic Police officers log offenses with vehicle number, violation type, location, and sample fine amount, generating a unique Challan ID.',
    icon: AlertTriangle,
  },
  {
    step: '02',
    title: 'Instant Verification',
    description:
      'Citizens can look up challans publicly by vehicle registration number or log in to inspect complete violation evidence and history.',
    icon: FileSearch,
  },
  {
    step: '03',
    title: 'Simulated Settlement',
    description:
      'Settle pending fines securely through the simulated payment gateway with atomic duplicate-payment protection.',
    icon: Lock,
  },
  {
    step: '04',
    title: 'Receipt & Audit Trail',
    description:
      'Receive an instant printable digital payment receipt while every action is recorded in the tamper-evident audit log.',
    icon: Receipt,
  },
];

const Home = () => {
  const { user, isAuthenticated } = useAuth();
  const [vehicleInput, setVehicleInput] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResult, setSearchResult] = useState(null);
  const [violations, setViolations] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        const res = await challanService.getCatalog();
        setViolations(res.data?.violations || []);
      } catch (_err) {
        // Silent fallback if backend is offline before start
      } finally {
        setLoadingCatalog(false);
      }
    };
    fetchCatalog();
  }, []);

  const handleVehicleSearch = async (e, overrideVehicle = null) => {
    if (e) e.preventDefault();
    const target = (overrideVehicle ?? vehicleInput).trim();
    if (target.length < 4) {
      toast.error('Please enter a valid vehicle registration number (min 4 characters)');
      return;
    }

    setVehicleInput(target.toUpperCase());
    setSearching(true);
    try {
      const data = await challanService.searchByVehicle(target);
      setSearchResult(data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to search vehicle challans'));
      setSearchResult(null);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-gov-dark via-gov-navy to-blue-900 py-14 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/15 px-3.5 py-1 text-xs font-semibold text-blue-200">
                <ShieldCheck className="h-4 w-4 text-blue-300" />
                Digital Traffic Enforcement &amp; Fine Settlement Portal
              </div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Transparent, Paperless E-Challan Management
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-blue-100/90 sm:text-lg">
                Verify traffic violation notices by vehicle registration number, review
                violation records, settle fines through our simulated payment workflow, and
                download instant digital receipts.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                {isAuthenticated ? (
                  <Link
                    to={getDashboardPathForRole(user.role)}
                    className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-bold text-gov-navy shadow-sm transition-colors hover:bg-blue-50"
                  >
                    Open My Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-bold text-gov-navy shadow-sm transition-colors hover:bg-blue-50"
                    >
                      Portal Login
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to="/register"
                      className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                    >
                      Register as Citizen
                    </Link>
                  </>
                )}
                <a
                  href="#check-challan"
                  className="inline-flex items-center gap-2 rounded-lg border border-blue-300/30 px-5 py-3 text-sm font-semibold text-blue-100 transition-colors hover:bg-white/10"
                >
                  <FileSearch className="h-4 w-4" />
                  Check Vehicle Challan
                </a>
              </div>
            </div>

            {/* Quick Links / Status Summary Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md">
                <h2 className="text-base font-bold text-white">Quick Citizen Services</h2>
                <p className="mt-1 text-xs text-blue-100">
                  Select a service below to access digital traffic enforcement tools.
                </p>
                <div className="mt-5 grid gap-3">
                  <a
                    href="#check-challan"
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/20"
                  >
                    <span className="flex items-center gap-2.5">
                      <Car className="h-4 w-4 text-blue-300" />
                      Search Challan by Vehicle Number
                    </span>
                    <ArrowRight className="h-4 w-4 text-blue-200" />
                  </a>
                  <Link
                    to="/login"
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/20"
                  >
                    <span className="flex items-center gap-2.5">
                      <Receipt className="h-4 w-4 text-emerald-300" />
                      Pay Pending Fine &amp; Print Receipt
                    </span>
                    <ArrowRight className="h-4 w-4 text-blue-200" />
                  </Link>
                  <a
                    href="#violations"
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/20"
                  >
                    <span className="flex items-center gap-2.5">
                      <FileText className="h-4 w-4 text-amber-300" />
                      View Sample Traffic Violation Rates
                    </span>
                    <ArrowRight className="h-4 w-4 text-blue-200" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Public Vehicle Challan Lookup Section */}
      <section id="check-challan" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 md:flex-row md:items-center">
            <div>
              <h2 className="text-xl font-bold text-gov-navy sm:text-2xl">
                Search Challan by Vehicle Registration Number
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Enter your vehicle number (e.g., <code className="font-mono font-semibold text-gov-blue">DL01AB1234</code>) to check active or settled challans.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>Sample vehicles:</span>
              {['DL01AB1234', 'MH12CD5678', 'UP16GH3456'].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => handleVehicleSearch(null, sample)}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono font-semibold text-slate-700 hover:border-gov-blue hover:text-gov-blue"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleVehicleSearch}
            className="mt-6 flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={vehicleInput}
                onChange={(e) => setVehicleInput(e.target.value.toUpperCase())}
                placeholder="Enter Vehicle Registration Number (e.g. DL01AB1234)"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-3 pl-11 pr-4 font-mono text-sm font-semibold uppercase text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:normal-case placeholder:text-slate-400 focus:border-gov-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gov-blue px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-gov-royal disabled:opacity-60"
            >
              {searching ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Search Challans
                </>
              )}
            </button>
          </form>

          {/* Search Results */}
          {searchResult && (
            <div className="mt-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-800">
                  Results for vehicle{' '}
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-gov-navy">
                    {searchResult.vehicleNumber}
                  </span>{' '}
                  ({searchResult.challans.length} found)
                </p>
                {searchResult.accessLevel === 'PUBLIC' && searchResult.challans.length > 0 && (
                  <Link
                    to="/login"
                    className="text-xs font-semibold text-gov-blue hover:underline"
                  >
                    Sign in to pay or view full details &rarr;
                  </Link>
                )}
              </div>

              {searchResult.challans.length === 0 ? (
                <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  <span>
                    No challans found for vehicle <strong>{searchResult.vehicleNumber}</strong>.
                  </span>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                      <tr>
                        <th className="px-4 py-3">Challan ID</th>
                        <th className="px-4 py-3">Owner</th>
                        <th className="px-4 py-3">Violation</th>
                        <th className="px-4 py-3">Location</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Fine (Demo)</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {searchResult.challans.map((c) => (
                        <tr key={c._id} className="hover:bg-slate-50">
                          <td className="px-4 py-3 font-mono text-xs font-semibold text-gov-navy">
                            {c.challanId}
                          </td>
                          <td className="px-4 py-3 text-slate-700">
                            {c.ownerName || c.ownerNameMasked}
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-800">
                            {c.violationType}
                          </td>
                          <td className="px-4 py-3 text-slate-600">{c.location}</td>
                          <td className="px-4 py-3 text-slate-600">
                            {formatDate(c.violationDate)}
                          </td>
                          <td className="px-4 py-3 font-semibold text-slate-900">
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
              )}
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gov-navy sm:text-3xl">
              How E-Challan Works
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
              A unified end-to-end digital enforcement pipeline connecting traffic officers,
              vehicle owners, and administrators.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 transition hover:border-blue-200 hover:bg-white hover:shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-gov-blue">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-400">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Important Traffic Violation Information */}
      <section id="violations" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold text-gov-navy sm:text-3xl">
              Traffic Violation Categories &amp; Sample Fines
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Standardized violation categories tracked by the portal.{' '}
              <span className="font-semibold text-amber-700">
                Note: Amounts shown are fictional demonstration data, not official government rates.
              </span>
            </p>
          </div>
        </div>

        {loadingCatalog ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 animate-pulse rounded-xl bg-slate-200" />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {violations.map((v) => (
              <div
                key={v.type}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-gov-navy">{v.type}</h3>
                    <Clock className="h-4 w-4 shrink-0 text-slate-400" />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {v.description}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-[11px] font-medium uppercase text-slate-400">
                    Demo Fine
                  </span>
                  <span className="text-base font-bold text-gov-blue">
                    {formatCurrency(v.defaultFine)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Frequently Asked Questions */}
      <section id="faq" className="border-t border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gov-navy sm:text-3xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Answers to common questions about digital challan lookup, disputes, and
              simulated payments.
            </p>
          </div>

          <div className="mt-8 space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50/50"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-slate-900 hover:bg-slate-100/70"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-gov-blue" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-200 bg-white px-5 py-4 text-sm leading-relaxed text-slate-600">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
