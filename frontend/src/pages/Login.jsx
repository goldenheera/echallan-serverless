import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck, KeyRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth, getDashboardPathForRole } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';

const DEMO_ACCOUNTS = [
  {
    label: 'Citizen',
    email: 'rahul.verma@citizen.demo',
    pass: 'Citizen@123',
    badge: 'bg-slate-100 text-slate-700',
  },
  {
    label: 'Traffic Police',
    email: 'officer.sharma@echallan.gov.demo',
    pass: 'Police@123',
    badge: 'bg-sky-100 text-sky-800',
  },
  {
    label: 'Admin',
    email: 'admin@echallan.gov.demo',
    pass: 'Admin@123',
    badge: 'bg-indigo-100 text-indigo-800',
  },
];

const Login = () => {
  const [form, setForm] = useState({
    email: '',
    password: '',
    rememberMe: true,
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const nextErrors = {};
    if (!form.email.trim()) {
      nextErrors.email = 'Email address is required';
    } else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address';
    }
    if (!form.password) {
      nextErrors.password = 'Password is required';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const user = await login(form);
      toast.success(`Welcome back, ${user.name}`);
      navigate(getDashboardPathForRole(user.role), { replace: true });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Invalid login credentials'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (account) => {
    setForm((prev) => ({
      ...prev,
      email: account.email,
      password: account.pass,
    }));
    setErrors({});
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-12 sm:px-6 lg:flex-row lg:items-start lg:py-16">
      {/* Login Form Card */}
      <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gov-navy text-white">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gov-navy sm:text-2xl">
              Portal Sign In
            </h1>
            <p className="text-xs text-slate-500">
              Secure HttpOnly cookie authentication for Citizens, Traffic Police &amp; Admins
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-slate-700">
              Email Address
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@example.com"
                className={`w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                  errors.email
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-300 focus:border-gov-blue focus:ring-blue-500/20'
                }`}
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-slate-700">
              Password
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Enter your password"
                className={`w-full rounded-xl border py-2.5 pl-10 pr-11 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                  errors.password
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-300 focus:border-gov-blue focus:ring-blue-500/20'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.password}</p>
            )}
          </div>

          <div className="flex items-center justify-between">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">
              <input
                type="checkbox"
                checked={form.rememberMe}
                onChange={(e) => setForm({ ...form, rememberMe: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-gov-blue focus:ring-gov-blue"
              />
              Keep me signed in on this device
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gov-blue px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-gov-royal disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing In...
              </>
            ) : (
              'Sign In to Portal'
            )}
          </button>
        </form>

        <p className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
          New vehicle owner?{' '}
          <Link to="/register" className="font-semibold text-gov-blue hover:underline">
            Register a Citizen Account
          </Link>
        </p>
      </div>

      {/* Fictional Demo Credentials Panel */}
      <div className="w-full rounded-2xl border border-blue-200 bg-blue-50/70 p-6 lg:w-96">
        <div className="flex items-center gap-2 text-gov-navy">
          <KeyRound className="h-5 w-5 text-gov-blue" />
          <h2 className="text-base font-bold">Fictional Demo Accounts</h2>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
          After seeding the database, click any role below to populate the login form
          with sample fictional credentials.
        </p>

        <div className="mt-4 space-y-3">
          {DEMO_ACCOUNTS.map((acc) => (
            <div
              key={acc.email}
              className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${acc.badge}`}
                >
                  {acc.label}
                </span>
                <button
                  type="button"
                  onClick={() => fillDemo(acc)}
                  className="text-xs font-semibold text-gov-blue hover:underline"
                >
                  Use Account
                </button>
              </div>
              <p className="mt-2 font-mono text-xs text-slate-700">{acc.email}</p>
              <p className="font-mono text-xs text-slate-500">Password: {acc.pass}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Login;
