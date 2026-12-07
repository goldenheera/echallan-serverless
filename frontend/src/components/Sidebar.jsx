import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Activity,
  ClipboardList,
  CreditCard,
  FilePlus2,
  FileText,
  Home,
  LayoutDashboard,
  ShieldAlert,
  ShieldCheck,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StatusBadge from './StatusBadge';

const MENU_BY_ROLE = {
  CITIZEN: [
    { to: '/citizen', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/citizen/challans', label: 'My Challans', icon: FileText },
    { to: '/citizen/payments', label: 'Payment History', icon: CreditCard },
    { to: '/citizen/profile', label: 'My Profile', icon: User },
  ],
  TRAFFIC_POLICE: [
    { to: '/police', label: 'Officer Dashboard', icon: LayoutDashboard, end: true },
    { to: '/police/create', label: 'Create Challan', icon: FilePlus2 },
    { to: '/police/challans', label: 'Manage Challans', icon: ClipboardList },
  ],
  ADMIN: [
    { to: '/admin', label: 'Admin Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/users', label: 'Manage Users', icon: Users },
    { to: '/admin/challans', label: 'Challans & Payments', icon: ShieldAlert },
    { to: '/admin/audit-logs', label: 'Audit Logs', icon: Activity },
  ],
};

const Sidebar = ({ open, onClose }) => {
  const { user } = useAuth();
  const menuItems = MENU_BY_ROLE[user?.role] || [];

  const sidebarContent = (
    <div className="flex h-full flex-col bg-gov-navy text-slate-100">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link to="/" className="flex items-center gap-2.5" onClick={onClose}>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-sm font-bold tracking-tight text-white">
              E-Challan
            </span>
            <span className="block text-[10px] uppercase tracking-wider text-blue-200">
              Gov Portal
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* User Info Summary */}
      <div className="border-b border-white/10 px-5 py-4">
        <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
        <p className="mt-0.5 truncate text-xs text-slate-300">{user?.email}</p>
        <div className="mt-2.5 flex items-center gap-2">
          <StatusBadge status={user?.role} />
          {user?.badgeNumber && (
            <span className="rounded bg-white/10 px-2 py-0.5 text-[11px] font-mono text-blue-100">
              {user.badgeNumber}
            </span>
          )}
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <Link
          to="/"
          onClick={onClose}
          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          <Home className="h-4 w-4" />
          Back to Public Portal
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {open && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <div className="relative z-10 w-64 max-w-[80vw]">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
