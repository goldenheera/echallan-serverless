import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, Search, UserCheck, UserPlus, UserX, X } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import { challanService } from '../../services/challanService';
import { extractErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('ALL');
  const [page, setPage] = useState(1);
  const [togglingId, setTogglingId] = useState(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
    role: 'TRAFFIC_POLICE',
    badgeNumber: '',
  });

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await challanService.getUsers({
        search,
        role,
        page,
        limit: 12,
      });
      setUsers(data.users || []);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load user directory'));
    } finally {
      setLoading(false);
    }
  }, [search, role, page]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleToggleStatus = async (user) => {
    setTogglingId(user._id);
    try {
      const res = await challanService.updateUserStatus(user._id, !user.isActive);
      toast.success(res.message);
      fetchUsers();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to update user status'));
    } finally {
      setTogglingId(null);
    }
  };

  const handleCreateOfficial = async (e) => {
    e.preventDefault();
    if (newUser.name.trim().length < 2 || !newUser.email.trim() || newUser.password.length < 6) {
      toast.error('Please fill all required fields (password min 6 chars)');
      return;
    }
    setCreating(true);
    try {
      const res = await challanService.createPrivilegedUser(newUser);
      toast.success(res.message || 'Official account created');
      setCreateOpen(false);
      setNewUser({
        name: '',
        email: '',
        mobile: '',
        password: '',
        role: 'TRAFFIC_POLICE',
        badgeNumber: '',
      });
      fetchUsers();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to create privileged account'));
    } finally {
      setCreating(false);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'User',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.name}</p>
          <p className="text-xs text-slate-500">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'mobile',
      header: 'Mobile',
      render: (row) => <span className="text-xs text-slate-700">{row.mobile}</span>,
    },
    {
      key: 'role',
      header: 'Role',
      render: (row) => (
        <div className="flex flex-col items-start gap-1">
          <StatusBadge status={row.role} />
          {row.badgeNumber && (
            <span className="font-mono text-[11px] text-slate-500">
              {row.badgeNumber}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'vehicles',
      header: 'Vehicles',
      render: (row) =>
        row.vehicleNumbers?.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {row.vehicleNumbers.map((v) => (
              <span
                key={v}
                className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700"
              >
                {v}
              </span>
            ))}
          </div>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        ),
    },
    {
      key: 'createdAt',
      header: 'Joined',
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: 'isActive',
      header: 'Account Status',
      render: (row) => (
        <StatusBadge
          status={row.isActive ? 'ACTIVE' : 'INACTIVE'}
          label={row.isActive ? 'Active' : 'Deactivated'}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          disabled={togglingId === row._id}
          onClick={() => handleToggleStatus(row)}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
            row.isActive
              ? 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
              : 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
          }`}
        >
          {togglingId === row._id ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : row.isActive ? (
            <>
              <UserX className="h-3.5 w-3.5" />
              Deactivate
            </>
          ) : (
            <>
              <UserCheck className="h-3.5 w-3.5" />
              Activate
            </>
          )}
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search users by name, email, mobile, badge, or vehicle..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-gov-blue focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="ALL">All Roles</option>
            <option value="CITIZEN">CITIZEN</option>
            <option value="TRAFFIC_POLICE">TRAFFIC_POLICE</option>
            <option value="ADMIN">ADMIN</option>
          </select>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gov-blue px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-gov-royal"
          >
            <UserPlus className="h-4 w-4" />
            Provision Officer / Admin
          </button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={users}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
      />

      {/* Provision Privileged Account Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-gov-navy">
                Create Official Portal Account
              </h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOfficial} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Official Email
                </label>
                <input
                  type="email"
                  required
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Mobile
                  </label>
                  <input
                    type="tel"
                    required
                    value={newUser.mobile}
                    onChange={(e) => setNewUser({ ...newUser, mobile: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Assigned Role
                  </label>
                  <select
                    value={newUser.role}
                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="TRAFFIC_POLICE">TRAFFIC_POLICE</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Badge / ID Number
                  </label>
                  <input
                    type="text"
                    value={newUser.badgeNumber}
                    onChange={(e) =>
                      setNewUser({ ...newUser, badgeNumber: e.target.value })
                    }
                    placeholder="e.g. TP-EAST-310"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Initial Password
                  </label>
                  <input
                    type="password"
                    required
                    value={newUser.password}
                    onChange={(e) =>
                      setNewUser({ ...newUser, password: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gov-blue px-4 py-2 text-xs font-semibold text-white hover:bg-gov-royal disabled:opacity-60"
                >
                  {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;
