import React from 'react';
import { Link } from 'react-router-dom';
import { FileQuestion, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-gov-blue">
          <FileQuestion className="h-8 w-8" />
        </div>
        <h1 className="mt-5 text-4xl font-extrabold text-gov-navy">404</h1>
        <h2 className="mt-2 text-lg font-bold text-slate-900">Portal Page Not Found</h2>
        <p className="mt-2 text-sm text-slate-600">
          The E-Challan service URL you requested could not be located or may have moved.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gov-blue px-5 py-2.5 text-sm font-semibold text-white hover:bg-gov-royal"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to Home Portal
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
