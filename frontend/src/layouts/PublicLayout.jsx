import React from 'react';
import { Outlet } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import Navbar from '../components/Navbar';

const PublicLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="no-print border-t border-slate-200 bg-gov-dark text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-2.5 text-white">
                <ShieldCheck className="h-6 w-6 text-blue-400" />
                <span className="text-base font-bold">
                  E-Challan Smart Traffic Portal
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-400">
                Unified digital traffic enforcement, online challan verification, and
                simulated fine settlement portal. Built as a modular monolith ready for
                AWS serverless microservices extraction.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Helpdesk &amp; Contact</h4>
              <ul className="mt-3 space-y-1.5 text-xs text-slate-400">
                <li>Traffic e-Governance Helpdesk: 1800-000-0100 (Demo Toll-Free)</li>
                <li>Support Email: support@echallan.gov.demo</li>
                <li>Hours: Monday – Saturday, 09:00 AM – 06:00 PM</li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Official Disclaimer</h4>
              <p className="mt-3 text-xs leading-relaxed text-slate-400">
                This application is a local software engineering demonstration portal. All
                user accounts, challans, fine amounts, and payment transactions are
                fictional and simulated. No real money or official government records are
                processed.
              </p>
            </div>
          </div>
          <div className="mt-8 border-t border-white/10 pt-5 text-center text-xs text-slate-500">
            &copy; {new Date().getFullYear()} E-Challan Smart Traffic Fine Management System.
            Demonstration Portal.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
