import { useState, useEffect, useCallback } from "react";
import {
  Search,
  Truck,
  CheckCircle,
  UserX,
  RefreshCw,
  Phone,
  Mail,
} from "lucide-react";
import userService from "../../services/userService";
import type { UserRecord } from "../../types/user.types";
import { useToast } from "../../hooks/useToast";
import StatCard from "../../components/common/StatCard";
import StatusChip from "../../components/common/StatusChip";
import Loader from "../../components/common/Loader";
import ErrorBanner from "../../components/common/ErrorBanner";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { extractApiErrorMessage } from "../../utils/validation";

export default function ManageDeliveryStaff() {
  const [staff, setStaff] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<UserRecord | null>(null);

  const { showSuccess, showError } = useToast();
  const [reloadTick, setReloadTick] = useState(0);

  const fetchStaff = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    userService
      .getAllUsers()
      .then((allUsers) => {
        if (!active) return;
        setStaff(
          allUsers.filter((u) => (u.role || "").toLowerCase() === "delivery")
        );
        setError(null);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            extractApiErrorMessage(err, "Failed to load delivery staff.")
          );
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
    if (!confirmTarget) return;
    const newStatus = confirmTarget.status === "active" ? "inactive" : "active";
    setUpdatingId(confirmTarget.user_id);
    try {
      await userService.updateUserStatus(confirmTarget.user_id, newStatus);
      showSuccess(
        `${confirmTarget.name} is now ${newStatus.toUpperCase()}.`
      );
      setConfirmTarget(null);
      await fetchStaff();
    } catch (err: unknown) {
      showError(
        extractApiErrorMessage(err, "Could not update delivery staff status.")
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredStaff = staff.filter((person) => {
    const matchesSearch = `${person.name} ${person.email} ${person.phone || ""}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || person.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeCount = staff.filter((s) => s.status === "active").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Delivery Staff Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View registered delivery drivers and manage their active status.
          </p>
        </div>

        <button
          onClick={fetchStaff}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchStaff} />}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard
          title="Total Delivery Personnel"
          value={staff.length}
          icon={<Truck size={22} />}
        />
        <StatCard
          title="Active & Ready to Assign"
          value={activeCount}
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
              Registered Delivery Staff
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Manage account access and operational availability.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter delivery staff by status"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-600"
            >
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            <div className="relative w-full sm:w-64">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Search personnel..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-4 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <Loader message="Loading delivery personnel..." />
          ) : (
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4">Name & ID</th>
                  <th className="px-5 py-4">Email</th>
                  <th className="px-5 py-4">Phone</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-center">Toggle Access</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredStaff.map((person) => (
                  <tr
                    key={person.user_id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-blue-50 p-2 text-blue-600">
                          <Truck size={18} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {person.name}
                          </p>
                          <p className="text-xs text-slate-400">
                            User ID: #{person.user_id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-700">
                      <span className="flex items-center gap-1.5">
                        <Mail size={14} className="text-slate-400" />
                        {person.email}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-700">
                      <span className="flex items-center gap-1.5">
                        <Phone size={14} className="text-slate-400" />
                        {person.phone || "Not provided"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <StatusChip status={person.status || "active"} />
                    </td>

                    <td className="px-5 py-4 text-center">
                      <button
                        disabled={updatingId === person.user_id}
                        onClick={() => setConfirmTarget(person)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                          person.status === "active"
                            ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                            : "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
                        }`}
                      >
                        {person.status === "active" ? (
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
                    </td>
                  </tr>
                ))}

                {filteredStaff.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-12 text-center text-sm text-slate-500"
                    >
                      No delivery staff members found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
          Showing {filteredStaff.length} of {staff.length} delivery personnel
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title={
          confirmTarget?.status === "active"
            ? "Deactivate Delivery Driver?"
            : "Activate Delivery Driver?"
        }
        message={`Are you sure you want to ${
          confirmTarget?.status === "active" ? "deactivate" : "activate"
        } ${confirmTarget?.name || "this driver"}?`}
        confirmLabel={
          confirmTarget?.status === "active" ? "Deactivate" : "Activate"
        }
        confirmColor={confirmTarget?.status === "active" ? "error" : "primary"}
        loading={updatingId !== null}
        onConfirm={handleToggleStatus}
        onClose={() => setConfirmTarget(null)}
      />
    </div>
  );
}
