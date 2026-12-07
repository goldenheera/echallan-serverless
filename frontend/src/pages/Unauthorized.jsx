import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth, getDashboardPathForRole } from '../context/AuthContext';

const Unauthorized = () => {
  const { user } = useAuth();
  const homeTarget = user ? getDashboardPathForRole(user.role) : '/';

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="max-w-md rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-3xl font-extrabold text-slate-900">403 Forbidden</h1>
        <p className="mt-2 text-sm text-slate-600">
          Your current account role ({user?.role || 'Guest'}) does not have permission to
          access this restricted government portal module.
        </p>
        <Link
          to={homeTarget}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gov-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-gov-royal"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to Authorized Dashboard
        </Link>
      </div>
    </div>
  );
};

export default Unauthorized;
