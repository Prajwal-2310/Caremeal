import { useState, useEffect, useCallback } from "react";
import {
  Search,
  Users,
  Shield,
  CheckCircle,
  UserX,
  RefreshCw,
  Mail,
  Phone,
} from "lucide-react";
import userService from "../../services/userService";
import type { UserRecord } from "../../types/user.types";
import { useToast } from "../../hooks/useToast";
import StatCard from "../../components/common/StatCard";
import StatusChip from "../../components/common/StatusChip";
import ErrorBanner from "../../components/common/ErrorBanner";
import Loader from "../../components/common/Loader";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { extractApiErrorMessage } from "../../utils/validation";

export function ManageUsers() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [confirmUser, setConfirmUser] = useState<UserRecord | null>(null);

  const { showSuccess, showError } = useToast();
  const [reloadTick, setReloadTick] = useState(0);

  const fetchUsers = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    userService
      .getAllUsers()
      .then((data) => {
        if (!active) return;
        setUsers(data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(extractApiErrorMessage(err, "Failed to load user accounts."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  const handleToggleStatus = async () => {
    if (!confirmUser) return;
    const newStatus = confirmUser.status === "active" ? "inactive" : "active";
    setUpdatingId(confirmUser.user_id);
    try {
      await userService.updateUserStatus(confirmUser.user_id, newStatus);
      showSuccess(
        `${confirmUser.name}'s account is now ${newStatus.toUpperCase()}.`
      );
      setConfirmUser(null);
      await fetchUsers();
    } catch (err: unknown) {
      showError(
        extractApiErrorMessage(err, "Could not update user account status.")
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch = `${u.name} ${u.email} ${u.phone || ""} ${u.role}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesRole =
      roleFilter === "all" ||
      (u.role || "").toLowerCase() === roleFilter.toLowerCase();
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            User Accounts & Access Control
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor customer, kitchen, and delivery accounts and manage account
            activation.
          </p>
        </div>

        <button
          onClick={fetchUsers}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchUsers} />}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Registered Users"
          value={users.length}
          icon={<Users size={22} />}
        />
        <StatCard
          title="Customers (Users)"
          value={
            users.filter((u) => (u.role || "").toLowerCase() === "user").length
          }
          icon={<Shield size={22} />}
          accentBg="#E0F2FE"
          accentColor="#0288D1"
        />
        <StatCard
          title="Active Accounts"
          value={users.filter((u) => u.status === "active").length}
          icon={<CheckCircle size={22} />}
          accentBg="#DCFCE7"
          accentColor="#15803D"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">
              All Registered Accounts
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Filter by role or search by name, email, or phone.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              aria-label="Filter users by role"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-600"
            >
              <option value="all">All Roles</option>
              <option value="admin">Admin</option>
              <option value="user">Customer</option>
              <option value="kitchen">Kitchen</option>
              <option value="delivery">Delivery</option>
            </select>

            <div className="relative w-full sm:w-64">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Search by name, email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-4 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <Loader message="Loading user accounts..." />
          ) : (
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4">User</th>
                  <th className="px-5 py-4">Contact</th>
                  <th className="px-5 py-4">Role</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-center">Account Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((user) => (
                  <tr key={user.user_id} className="transition hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-slate-800">
                        {user.name}
                      </p>
                      <p className="text-xs text-slate-400">
                        ID: #{user.user_id}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="flex items-center gap-1.5 text-sm text-slate-700">
                        <Mail size={13} className="text-slate-400" />
                        {user.email}
                      </p>
                      {user.phone && (
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
                          <Phone size={13} className="text-slate-400" />
                          {user.phone}
                        </p>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase ${
                          user.role === "admin"
                            ? "border-blue-200 bg-blue-50 text-blue-700"
                            : user.role === "delivery"
                            ? "border-sky-200 bg-sky-50 text-sky-700"
                            : "border-slate-200 bg-slate-100 text-slate-700"
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <StatusChip status={user.status || "active"} />
                    </td>

                    <td className="px-5 py-4 text-center">
                      {user.role !== "admin" ? (
                        <button
                          disabled={updatingId === user.user_id}
                          onClick={() => setConfirmUser(user)}
                          className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                            user.status === "active"
                              ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                              : "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
                          }`}
                        >
                          {user.status === "active" ? (
                            <>
                              <UserX size={13} />
                              Deactivate
                            </>
                          ) : (
                            <>
                              <CheckCircle size={13} />
                              Activate
                            </>
                          )}
                        </button>
                      ) : (
                        <span className="text-xs italic text-slate-400">
                          Protected
                        </span>
                      )}
                    </td>
                  </tr>
                ))}

                {filteredUsers.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-12 text-center text-sm text-slate-500"
                    >
                      No users found matching the filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
          Showing {filteredUsers.length} of {users.length} user accounts
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmUser)}
        title={
          confirmUser?.status === "active"
            ? "Deactivate User Account?"
            : "Activate User Account?"
        }
        message={`Are you sure you want to ${
          confirmUser?.status === "active" ? "deactivate" : "activate"
        } ${confirmUser?.name || "this user"}?`}
        confirmLabel={
          confirmUser?.status === "active" ? "Deactivate" : "Activate"
        }
        confirmColor={confirmUser?.status === "active" ? "error" : "primary"}
        loading={updatingId !== null}
        onConfirm={handleToggleStatus}
        onClose={() => setConfirmUser(null)}
      />
    </div>
  );
}

export default ManageUsers;
