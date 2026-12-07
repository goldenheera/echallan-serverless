import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, FilePlus2, Loader2, Search, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { challanService } from '../../services/challanService';
import { extractErrorMessage } from '../../services/api';

const CreateChallan = () => {
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [lookingUp, setLookingUp] = useState(false);
  const [createdChallan, setCreatedChallan] = useState(null);

  const defaultDateTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  };

  const [form, setForm] = useState({
    vehicleNumber: '',
    ownerName: '',
    violationType: 'Overspeeding',
    description: '',
    fineAmount: 1500,
    location: '',
    violationDate: defaultDateTime(),
    remarks: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const loadCatalog = async () => {
      try {
        const res = await challanService.getCatalog();
        const list = res.data?.violations || [];
        setCatalog(list);
        if (list.length > 0) {
          setForm((prev) => ({
            ...prev,
            violationType: list[0].type,
            fineAmount: list[0].defaultFine,
            description: list[0].description,
          }));
        }
      } catch (_err) {
        // Fallback handled gracefully
      }
    };
    loadCatalog();
  }, []);

  const handleViolationChange = (type) => {
    const match = catalog.find((item) => item.type === type);
    setForm((prev) => ({
      ...prev,
      violationType: type,
      fineAmount: match ? match.defaultFine : prev.fineAmount,
      description: match ? match.description : prev.description,
    }));
  };

  const lookupVehicleOwner = async () => {
    if (form.vehicleNumber.trim().length < 4) {
      toast.error('Enter vehicle number first to look up registered owner');
      return;
    }
    setLookingUp(true);
    try {
      const res = await challanService.searchCitizens(form.vehicleNumber.trim());
      const matched = (res.citizens || [])[0];
      if (matched) {
        setForm((prev) => ({ ...prev, ownerName: matched.name }));
        toast.success(`Matched registered citizen: ${matched.name}`);
      } else {
        toast('No registered portal citizen matched this vehicle. Enter owner name manually.');
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Owner lookup failed'));
    } finally {
      setLookingUp(false);
    }
  };

  const validate = () => {
    const next = {};
    if (form.vehicleNumber.trim().length < 4) {
      next.vehicleNumber = 'Vehicle registration number must be at least 4 characters';
    }
    if (form.ownerName.trim().length < 2) {
      next.ownerName = 'Vehicle owner name is required';
    }
    if (form.description.trim().length < 5) {
      next.description = 'Violation description must be at least 5 characters';
    }
    if (!form.fineAmount || Number(form.fineAmount) <= 0) {
      next.fineAmount = 'Fine amount must be greater than 0';
    }
    if (form.location.trim().length < 3) {
      next.location = 'Violation location is required';
    }
    if (!form.violationDate) {
      next.violationDate = 'Violation date and time are required';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await challanService.createChallan({
        ...form,
        vehicleNumber: form.vehicleNumber.trim().toUpperCase(),
        fineAmount: Number(form.fineAmount),
      });
      toast.success(res.message || 'Challan issued successfully');
      setCreatedChallan(res.data.challan);
      setForm((prev) => ({
        ...prev,
        vehicleNumber: '',
        ownerName: '',
        location: '',
        remarks: '',
        violationDate: defaultDateTime(),
      }));
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to create challan'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {createdChallan && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
            <div>
              <p className="text-sm font-bold">
                Challan {createdChallan.challanId} Issued Successfully
              </p>
              <p className="text-xs text-emerald-700">
                Vehicle {createdChallan.vehicleNumber} &bull; {createdChallan.violationType}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/police/challans')}
            className="rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            View in Manage Challans
          </button>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gov-navy text-white">
              <FilePlus2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gov-navy">Issue New E-Challan</h2>
              <p className="text-xs text-slate-500">
                Unique Challan ID is automatically generated upon submission.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
          <span>
            Fine amounts populated below are <strong>fictional demonstration data</strong>{' '}
            and not official statutory government rates.
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-slate-700">
                Vehicle Registration Number
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  type="text"
                  value={form.vehicleNumber}
                  onChange={(e) =>
                    setForm({ ...form, vehicleNumber: e.target.value.toUpperCase() })
                  }
                  placeholder="e.g. DL01AB1234"
                  className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm uppercase focus:border-gov-blue focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <button
                  type="button"
                  onClick={lookupVehicleOwner}
                  disabled={lookingUp}
                  title="Auto-fill registered citizen owner"
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  {lookingUp ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                  Lookup
                </button>
              </div>
              {errors.vehicleNumber && (
                <p className="mt-1 text-xs text-rose-600">{errors.vehicleNumber}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700">
                Vehicle Owner Name
              </label>
              <input
                type="text"
                value={form.ownerName}
                onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                placeholder="e.g. Rahul Verma"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-gov-blue focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              {errors.ownerName && (
                <p className="mt-1 text-xs text-rose-600">{errors.ownerName}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-slate-700">
                Violation Type
              </label>
              <select
                value={form.violationType}
                onChange={(e) => handleViolationChange(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-gov-blue focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {(catalog.length > 0
                  ? catalog
                  : [
                      { type: 'Overspeeding' },
                      { type: 'No Helmet' },
                      { type: 'No Seat Belt' },
                      { type: 'Red Light Violation' },
                      { type: 'Driving Without License' },
                      { type: 'Illegal Parking' },
                      { type: 'Wrong Side Driving' },
                      { type: 'Using Mobile While Driving' },
                    ]
                ).map((item) => (
                  <option key={item.type} value={item.type}>
                    {item.type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700">
                Sample Fine Amount (INR Demo)
              </label>
              <input
                type="number"
                min="1"
                value={form.fineAmount}
                onChange={(e) => setForm({ ...form, fineAmount: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold focus:border-gov-blue focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              {errors.fineAmount && (
                <p className="mt-1 text-xs text-rose-600">{errors.fineAmount}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700">
              Violation Description
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the traffic offense observed..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-gov-blue focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-600">{errors.description}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-slate-700">
                Violation Location
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. Ring Road Sector 14 Junction"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-gov-blue focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              {errors.location && (
                <p className="mt-1 text-xs text-rose-600">{errors.location}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700">
                Violation Date &amp; Time
              </label>
              <input
                type="datetime-local"
                value={form.violationDate}
                onChange={(e) => setForm({ ...form, violationDate: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-gov-blue focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              {errors.violationDate && (
                <p className="mt-1 text-xs text-rose-600">{errors.violationDate}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700">
              Officer Remarks <span className="font-normal text-slate-400">(Optional)</span>
            </label>
            <input
              type="text"
              value={form.remarks}
              onChange={(e) => setForm({ ...form, remarks: e.target.value })}
              placeholder="e.g. Captured via patrol speed radar"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-gov-blue focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={() => navigate('/police')}
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-gov-blue px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-gov-royal disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Issuing Challan...
                </>
              ) : (
                <>
                  <FilePlus2 className="h-4 w-4" />
                  Generate &amp; Issue Challan
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateChallan;
