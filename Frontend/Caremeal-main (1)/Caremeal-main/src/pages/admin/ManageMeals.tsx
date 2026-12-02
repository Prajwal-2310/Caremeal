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
  CheckCircle2,
  XCircle,
  RefreshCw,
} from "lucide-react";
import mealService from "../../services/mealService";
import kitchenService from "../../services/kitchenService";
import type { MealRecord } from "../../types/meal.types";
import type { KitchenRecord } from "../../types/kitchen.types";
import { useToast } from "../../hooks/useToast";
import StatCard from "../../components/common/StatCard";
import Loader from "../../components/common/Loader";
import ErrorBanner from "../../components/common/ErrorBanner";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { extractApiErrorMessage } from "../../utils/validation";

const emptyForm = {
  kitchen_id: "",
  meal_name: "",
  category: "lunch",
  description: "",
  dietary_tags: "",
  price: "",
  availability: "1",
};

function ManageMeals() {
  const [meals, setMeals] = useState<MealRecord[]>([]);
  const [kitchens, setKitchens] = useState<KitchenRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [formData, setFormData] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const { showSuccess, showError } = useToast();
  const [reloadTick, setReloadTick] = useState(0);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([mealService.getAllMeals(), kitchenService.getAllKitchens()])
      .then(([mealsData, kitchensData]) => {
        if (!active) return;
        setMeals(mealsData);
        const approved = kitchensData.filter(
          (k) =>
            (k.status || "").toLowerCase() === "approved" ||
            (k.status || "").toLowerCase() === "active"
        );
        setKitchens(approved);
        setError(null);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(extractApiErrorMessage(err, "Failed to load meals."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  const kitchenMap = new Map<number, string>();
  kitchens.forEach((k) => kitchenMap.set(k.kitchen_id, k.kitchen_name));

  const handleAdd = () => {
    setEditingId(null);
    setFormData({
      ...emptyForm,
      kitchen_id: kitchens[0] ? String(kitchens[0].kitchen_id) : "",
    });
    setFormError(null);
    setShowForm(true);
  };

  const handleEdit = (m: MealRecord) => {
    setEditingId(m.meal_id);
    setFormData({
      kitchen_id: String(m.kitchen_id),
      meal_name: m.meal_name || "",
      category: m.category || "lunch",
      description: m.description || "",
      dietary_tags: m.dietary_tags || "",
      price: String(m.price || ""),
      availability: String(m.availability ?? 1),
    });
    setFormError(null);
    setShowForm(true);
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.meal_name.trim() || !formData.kitchen_id) {
      setFormError("Meal name and approved kitchen are required.");
      return;
    }

    if (Number(formData.price) <= 0) {
      setFormError("Price must be greater than zero.");
      return;
    }

    setSubmitting(true);
    const payload = {
      kitchen_id: Number(formData.kitchen_id),
      meal_name: formData.meal_name.trim(),
      category: formData.category,
      description: formData.description.trim() || null,
      dietary_tags: formData.dietary_tags.trim() || null,
      price: Number(formData.price),
      availability: Number(formData.availability),
    };

    try {
      if (editingId !== null) {
        await mealService.updateMeal(editingId, payload);
        showSuccess("Meal updated successfully.");
      } else {
        await mealService.createMeal(payload);
        showSuccess("Meal added to menu successfully.");
      }
      setShowForm(false);
      setEditingId(null);
      setFormData(emptyForm);
      await fetchData();
    } catch (err: unknown) {
      setFormError(extractApiErrorMessage(err, "Failed to save meal."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    setSubmitting(true);
    try {
      await mealService.deleteMeal(deleteId);
      showSuccess("Meal deleted successfully.");
      setDeleteId(null);
      await fetchData();
    } catch (err: unknown) {
      showError(
        extractApiErrorMessage(
          err,
          "Could not delete meal. It may already be part of existing customer orders."
        )
      );
      setDeleteId(null);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredMeals = meals.filter((meal) => {
    const matchesSearch =
      `${meal.meal_name} ${meal.category} ${meal.dietary_tags || ""} ${
        kitchenMap.get(meal.kitchen_id) || ""
      }`
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
    const matchesCategory =
      categoryFilter === "all" ||
      meal.category.toLowerCase() === categoryFilter.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  const availableCount = meals.filter((m) => m.availability === 1).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Manage Meals
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Add, update, and manage diet menu items and pricing across kitchens.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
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
            Add Meal
          </button>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchData} />}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Menu Items"
          value={meals.length}
          icon={<Utensils size={22} />}
        />
        <StatCard
          title="Available to Order"
          value={availableCount}
          icon={<CheckCircle2 size={22} />}
          accentBg="#DCFCE7"
          accentColor="#15803D"
        />
        <StatCard
          title="Currently Unavailable"
          value={meals.length - availableCount}
          icon={<XCircle size={22} />}
          accentBg="#FEE2E2"
          accentColor="#DC2626"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">Menu Records</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              All registered meals across approved kitchens.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter meals by category"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-600"
            >
              <option value="all">All Categories</option>
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
              <option value="juice">Juice</option>
              <option value="snacks">Snacks</option>
              <option value="other">Other</option>
            </select>

            <div className="relative w-full sm:w-64">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Search meals..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-4 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <Loader message="Loading meals..." />
          ) : (
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4">Meal</th>
                  <th className="px-5 py-4">Kitchen</th>
                  <th className="px-5 py-4">Category & Diet</th>
                  <th className="px-5 py-4">Price</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredMeals.map((meal) => (
                  <tr
                    key={meal.meal_id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-blue-50 p-2 text-blue-600">
                          <Utensils size={18} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {meal.meal_name}
                          </p>
                          <p className="line-clamp-1 text-xs text-slate-400">
                            {meal.description || "No description"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-700">
                      {kitchenMap.get(meal.kitchen_id) ||
                        `Kitchen #${meal.kitchen_id}`}
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-blue-700">
                        {meal.category}
                      </span>
                      {meal.dietary_tags && (
                        <p className="mt-1 text-xs text-slate-500">
                          {meal.dietary_tags}
                        </p>
                      )}
                    </td>

                    <td className="px-5 py-4 text-sm font-bold text-slate-800">
                      ₹{Number(meal.price).toFixed(0)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          meal.availability === 1
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {meal.availability === 1 ? "Available" : "Unavailable"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleEdit(meal)}
                          title="Edit meal"
                          className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          onClick={() => setDeleteId(meal.meal_id)}
                          title="Delete meal"
                          className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredMeals.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-sm text-slate-500"
                    >
                      No meals found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
          Showing {filteredMeals.length} of {meals.length} meals
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingId !== null ? "Edit Meal" : "Add Meal to Menu"}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Enter diet meal details.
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
                  Meal Name *
                </label>
                <input
                  type="text"
                  name="meal_name"
                  value={formData.meal_name}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Low-Sodium Vegetable Khichdi"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Approved Kitchen *
                </label>
                <select
                  name="kitchen_id"
                  value={formData.kitchen_id}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="" disabled>
                    Select approved kitchen
                  </option>
                  {kitchens.map((k) => (
                    <option key={k.kitchen_id} value={k.kitchen_id}>
                      {k.kitchen_name} (ID: #{k.kitchen_id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Category *
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="juice">Juice</option>
                    <option value="snacks">Snacks</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    required
                    min="1"
                    step="1"
                    placeholder="e.g. 150"
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Dietary Tags
                </label>
                <input
                  type="text"
                  name="dietary_tags"
                  value={formData.dietary_tags}
                  onChange={handleChange}
                  placeholder="e.g. Diabetic, Renal, Low Fat, Pure Veg"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={2}
                  placeholder="Nutritional description of this diet meal..."
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Availability
                </label>
                <select
                  name="availability"
                  value={formData.availability}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="1">Available (In Stock)</option>
                  <option value="0">Unavailable</option>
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
                    : "Add Meal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Meal?"
        message="Are you sure you want to delete this meal item from the menu?"
        confirmLabel="Delete"
        confirmColor="error"
        loading={submitting}
        onConfirm={handleDelete}
        onClose={() => setDeleteId(null)}
      />
    </div>
  );
}

export default ManageMeals;
