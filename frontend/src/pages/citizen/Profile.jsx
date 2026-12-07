import React, { useState } from 'react';
import { Car, Loader2, Plus, Save, Trash2, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';

const Profile = () => {
  const { user, updateUserProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [vehicles, setVehicles] = useState(user?.vehicleNumbers || []);
  const [newVehicle, setNewVehicle] = useState('');
  const [saving, setSaving] = useState(false);

  const handleAddVehicle = () => {
    const clean = newVehicle.trim().toUpperCase().replace(/[\s-]+/g, '');
    if (clean.length < 4) {
      toast.error('Vehicle number must be at least 4 characters');
      return;
    }
    if (vehicles.includes(clean)) {
      toast.error('This vehicle is already in your list');
      return;
    }
    setVehicles((prev) => [...prev, clean]);
    setNewVehicle('');
  };

  const handleRemoveVehicle = (v) => {
    setVehicles((prev) => prev.filter((item) => item !== v));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error('Full name must be at least 2 characters');
      return;
    }
    if (!/^[0-9+\-\s]{7,15}$/.test(mobile.trim())) {
      toast.error('Please enter a valid mobile number');
      return;
    }

    setSaving(true);
    try {
      await updateUserProfile({
        name: name.trim(),
        mobile: mobile.trim(),
        vehicleNumbers: vehicles,
      });
      toast.success('Profile and linked vehicles updated');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update profile'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gov-navy text-white">
              <User className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gov-navy">Citizen Profile</h2>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>
          </div>
          <StatusBadge status={user?.role} />
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-gov-blue focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700">
                Mobile Number
              </label>
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-gov-blue focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          {/* Vehicle Registration Numbers */}
          <div className="border-t border-slate-100 pt-5">
            <label className="block text-sm font-semibold text-slate-700">
              Linked Vehicle Registration Numbers
            </label>
            <p className="mt-0.5 text-xs text-slate-500">
              Adding a vehicle number automatically links any matching challans to your
              Citizen Dashboard.
            </p>

            <div className="mt-3 flex gap-2">
              <div className="relative flex-1">
                <Car className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={newVehicle}
                  onChange={(e) => setNewVehicle(e.target.value.toUpperCase())}
                  placeholder="Enter vehicle registration (e.g. DL01AB1234)"
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 font-mono text-sm uppercase focus:border-gov-blue focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleAddVehicle}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>

            {vehicles.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {vehicles.map((v) => (
                  <span
                    key={v}
                    className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 font-mono text-xs font-bold text-gov-navy"
                  >
                    {v}
                    <button
                      type="button"
                      onClick={() => handleRemoveVehicle(v)}
                      className="text-slate-400 hover:text-rose-600"
                      aria-label={`Remove ${v}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end border-t border-slate-100 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gov-blue px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-gov-royal disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Profile
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
