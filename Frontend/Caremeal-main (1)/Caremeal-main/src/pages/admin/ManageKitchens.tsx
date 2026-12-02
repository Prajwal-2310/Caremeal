import {
  useState,
  useEffect,
  useCallback,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Utensils,
  MapPin,
  Phone,
  CheckCircle2,
  Clock,
  RefreshCw,
  Eye,
} from "lucide-react";
import kitchenService from "../../services/kitchenService";
import mealService from "../../services/mealService";
import type { KitchenRecord, KitchenStatus } from "../../types/kitchen.types";
import type { MealRecord } from "../../types/meal.types";
import { useToast } from "../../hooks/useToast";
import StatCard from "../../components/common/StatCard";
import StatusChip from "../../components/common/StatusChip";
import Loader from "../../components/common/Loader";
import ErrorBanner from "../../components/common/ErrorBanner";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { extractApiErrorMessage } from "../../utils/validation";

const emptyForm = {
  kitchen_name: "",
  contact_number: "",
  address: "",
  status: "pending" as KitchenStatus,
};

function ManageKitchens() {
  const [kitchens, setKitchens] = useState<KitchenRecord[]>([]);
  const [meals, setMeals] = useState<MealRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [viewKitchen, setViewKitchen] = useState<KitchenRecord | null>(null);
  const [formData, setFormData] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const { showSuccess, showError } = useToast();
  const [reloadTick, setReloadTick] = useState(0);

  const fetchKitchens = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([kitchenService.getAllKitchens(), mealService.getAllMeals()])
      .then(([kitchensData, mealsData]) => {
        if (!active) return;
        setKitchens(kitchensData);
        setMeals(mealsData);
        setError(null);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(extractApiErrorMessage(err, "Failed to load kitchens."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  const handleAdd = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setFormError(null);
    setShowForm(true);
  };

  const handleEdit = (kitchen: KitchenRecord) => {
    setEditingId(kitchen.kitchen_id);
    setFormData({
      kitchen_name: kitchen.kitchen_name || "",
      contact_number: kitchen.contact_number || "",
      address: kitchen.address || "",
      status: kitchen.status || "pending",
    });
    setFormError(null);
    setShowForm(true);
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.kitchen_name.trim() || !formData.address.trim()) {
      setFormError("Kitchen name and address are required.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        kitchen_name: formData.kitchen_name.trim(),
        contact_number: formData.contact_number.trim(),
        address: formData.address.trim(),
        status: formData.status,
      };
      if (editingId !== null) {
        await kitchenService.updateKitchen(editingId, payload);
        showSuccess("Kitchen updated successfully.");
      } else {
        await kitchenService.createKitchen(payload);
        showSuccess("Partner kitchen added successfully.");
      }
      setShowForm(false);
      setEditingId(null);
      setFormData(emptyForm);
      await fetchKitchens();
    } catch (err: unknown) {
      setFormError(extractApiErrorMessage(err, "Failed to save kitchen."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickStatusChange = async (
    kitchen: KitchenRecord,
    newStatus: KitchenStatus
  ) => {
    try {
      await kitchenService.updateKitchen(kitchen.kitchen_id, {
        kitchen_name: kitchen.kitchen_name,
        contact_number: kitchen.contact_number,
        address: kitchen.address,
        status: newStatus,
      });
      showSuccess(`${kitchen.kitchen_name} marked as ${newStatus}.`);
      await fetchKitchens();
    } catch (err: unknown) {
      showError(extractApiErrorMessage(err, "Could not update kitchen status."));
    }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    setSubmitting(true);
    try {
      await kitchenService.deleteKitchen(deleteId);
      showSuccess("Kitchen deleted successfully.");
      setDeleteId(null);
      await fetchKitchens();
    } catch (err: unknown) {
      showError(
        extractApiErrorMessage(
          err,
          "Could not delete kitchen. It may be referenced by existing meals or orders."
        )
      );
      setDeleteId(null);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredKitchens = kitchens.filter((kitchen) => {
    const matchesSearch = [
      kitchen.kitchen_name,
      kitchen.address,
      kitchen.contact_number || "",
    ].some((val) => val.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus =
      statusFilter === "all" || kitchen.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const approvedCount = kitchens.filter((k) => k.status === "approved").length;
  const pendingCount = kitchens.filter((k) => k.status === "pending").length;

  const kitchenMeals = viewKitchen
    ? meals.filter((m) => m.kitchen_id === viewKitchen.kitchen_id)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Manage Kitchens
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review applications, approve partner kitchens, and inspect menus.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchKitchens}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
          <button
            onClick={handleAdd}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Kitchen
          </button>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchKitchens} />}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Kitchens"
          value={kitchens.length}
          icon={<Utensils size={22} />}
        />
        <StatCard
          title="Approved / Active"
          value={approvedCount}
          icon={<CheckCircle2 size={22} />}
          accentBg="#DCFCE7"
          accentColor="#15803D"
        />
        <StatCard
          title="Pending Review"
          value={pendingCount}
          icon={<Clock size={22} />}
          accentBg="#FEF3C7"
          accentColor="#B45309"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">Kitchen Records</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Approve, reject, or inspect registered partner kitchens.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter kitchens by status"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-600"
            >
              <option value="all">All Statuses</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>

            <div className="relative w-full sm:w-64">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Search kitchens..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-4 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <Loader message="Loading kitchens..." />
          ) : (
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4">Kitchen</th>
                  <th className="px-5 py-4">Address</th>
                  <th className="px-5 py-4">Contact</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredKitchens.map((kitchen) => (
                  <tr
                    key={kitchen.kitchen_id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-blue-50 p-2 text-blue-600">
                          <Utensils size={19} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {kitchen.kitchen_name}
                          </p>
                          <p className="text-xs text-slate-400">
                            ID: #{kitchen.kitchen_id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="flex items-center gap-1.5 text-sm text-slate-700">
                        <MapPin size={14} className="text-slate-400 shrink-0" />
                        {kitchen.address}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="flex items-center gap-1.5 text-sm text-slate-700">
                        <Phone size={14} className="text-slate-400" />
                        {kitchen.contact_number || "Not provided"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <StatusChip status={kitchen.status || "pending"} />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => setViewKitchen(kitchen)}
                          title="View kitchen details & menu"
                          className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-100"
                        >
                          <Eye size={17} />
                        </button>
                        {kitchen.status !== "approved" && (
                          <button
                            onClick={() =>
                              handleQuickStatusChange(kitchen, "approved")
                            }
                            className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                          >
                            Approve
                          </button>
                        )}
                        {kitchen.status !== "rejected" && (
                          <button
                            onClick={() =>
                              handleQuickStatusChange(kitchen, "rejected")
                            }
                            className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                          >
                            Reject
                          </button>
                        )}
                        <button
                          onClick={() => handleEdit(kitchen)}
                          title="Edit kitchen"
                          className="rounded-lg p-1.5 text-blue-600 transition hover:bg-blue-50"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          onClick={() => setDeleteId(kitchen.kitchen_id)}
                          title="Delete kitchen"
                          className="rounded-lg p-1.5 text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredKitchens.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-12 text-center text-sm text-slate-500"
                    >
                      No kitchens found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
          Showing {filteredKitchens.length} of {kitchens.length} kitchens
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingId !== null ? "Edit Kitchen" : "Add Partner Kitchen"}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Enter kitchen profile details.
                </p>
              </div>
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div className="mx-5 mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Kitchen Name *
                </label>
                <input
                  type="text"
                  name="kitchen_name"
                  value={formData.kitchen_name}
                  onChange={handleChange}
                  required
                  placeholder="Enter kitchen name"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Address *
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  placeholder="Enter address"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Contact Number
                </label>
                <input
                  type="tel"
                  name="contact_number"
                  value={formData.contact_number}
                  onChange={handleChange}
                  placeholder="Enter contact number"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {submitting
                    ? "Saving..."
                    : editingId !== null
                    ? "Save Changes"
                    : "Add Kitchen"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Kitchen Details Modal */}
      {viewKitchen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {viewKitchen.kitchen_name}
                </h2>
                <p className="text-xs text-slate-500">
                  Kitchen ID: #{viewKitchen.kitchen_id}
                </p>
              </div>
              <button
                onClick={() => setViewKitchen(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="rounded-xl bg-slate-50 p-4 text-sm space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">
                    Status
                  </span>
                  <StatusChip status={viewKitchen.status} />
                </div>
                <p className="text-slate-700">
                  <strong>Address:</strong> {viewKitchen.address}
                </p>
                <p className="text-slate-700">
                  <strong>Contact:</strong>{" "}
                  {viewKitchen.contact_number || "Not provided"}
                </p>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Meals Listed by This Kitchen ({kitchenMeals.length})
                </h3>
                {kitchenMeals.length === 0 ? (
                  <p className="text-xs italic text-slate-400">
                    No meals registered under this kitchen yet.
                  </p>
                ) : (
                  <div className="max-h-56 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200">
                    {kitchenMeals.map((m) => (
                      <div
                        key={m.meal_id}
                        className="flex items-center justify-between p-3 text-sm"
                      >
                        <div>
                          <p className="font-semibold text-slate-800">
                            {m.meal_name}
                          </p>
                          <p className="text-xs capitalize text-slate-500">
                            {m.category}
                          </p>
                        </div>
                        <span className="font-bold text-blue-700">
                          ₹{Number(m.price).toFixed(0)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-100 p-4">
              <button
                onClick={() => setViewKitchen(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Kitchen?"
        message="Are you sure you want to delete this kitchen? This action will remove the record if no dependent meals or orders exist."
        confirmLabel="Delete"
        confirmColor="error"
        loading={submitting}
        onConfirm={handleDelete}
        onClose={() => setDeleteId(null)}
      />
    </div>
  );
}

export default ManageKitchens;
