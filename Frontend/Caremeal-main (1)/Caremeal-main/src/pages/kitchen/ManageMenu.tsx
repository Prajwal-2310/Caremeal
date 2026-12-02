import {
  useState,
  useEffect,
  useCallback,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  Plus,
  Trash2,
  Pencil,
  Utensils,
  RefreshCw,
  Search,
  X,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import mealService from "../../services/mealService";
import kitchenService from "../../services/kitchenService";
import type { MealRecord } from "../../types/meal.types";
import type { KitchenRecord } from "../../types/kitchen.types";
import { useToast } from "../../hooks/useToast";
import Loader from "../../components/common/Loader";
import ErrorBanner from "../../components/common/ErrorBanner";
import EmptyState from "../../components/common/EmptyState";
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

function ManageMenu() {
  const [meals, setMeals] = useState<MealRecord[]>([]);
  const [kitchens, setKitchens] = useState<KitchenRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [formData, setFormData] = useState(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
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
        setKitchens(kitchensData);
        setError(null);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(extractApiErrorMessage(err, "Failed to load menu items."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  const kitchenMap = new Map(
    kitchens.map((k) => [k.kitchen_id, k.kitchen_name])
  );

  const openAdd = () => {
    setEditingId(null);
    setFormData({
      ...emptyForm,
      kitchen_id: kitchens[0] ? String(kitchens[0].kitchen_id) : "",
    });
    setFormError(null);
    setShowForm(true);
  };

  const openEdit = (meal: MealRecord) => {
    setEditingId(meal.meal_id);
    setFormData({
      kitchen_id: String(meal.kitchen_id),
      meal_name: meal.meal_name,
      category: meal.category,
      description: meal.description || "",
      dietary_tags: meal.dietary_tags || "",
      price: String(meal.price),
      availability: String(meal.availability),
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
      setFormError("Meal name and kitchen are required.");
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
        showSuccess("Meal added to kitchen menu.");
      }
      setShowForm(false);
      await fetchData();
    } catch (err: unknown) {
      setFormError(extractApiErrorMessage(err, "Failed to save meal."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleAvailability = async (meal: MealRecord) => {
    const nextAvailability = meal.availability === 1 ? 0 : 1;
    try {
      await mealService.updateMeal(meal.meal_id, {
        kitchen_id: meal.kitchen_id,
        meal_name: meal.meal_name,
        category: meal.category,
        description: meal.description || null,
        dietary_tags: meal.dietary_tags || null,
        price: Number(meal.price),
        availability: nextAvailability,
      });
      showSuccess(
        `${meal.meal_name} marked as ${
          nextAvailability === 1 ? "Available" : "Unavailable"
        }.`
      );
      await fetchData();
    } catch (err: unknown) {
      showError(extractApiErrorMessage(err, "Could not update availability."));
    }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    setSubmitting(true);
    try {
      await mealService.deleteMeal(deleteId);
      showSuccess("Meal deleted from menu.");
      setDeleteId(null);
      await fetchData();
    } catch (err: unknown) {
      showError(extractApiErrorMessage(err, "Could not delete meal."));
      setDeleteId(null);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredMeals = meals.filter((m) => {
    const matchesSearch = `${m.meal_name} ${m.dietary_tags || ""} ${
      m.description || ""
    }`
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesCat =
      categoryFilter === "all" ||
      m.category.toLowerCase() === categoryFilter.toLowerCase();
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Manage Food Menu
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Add new dishes, update prices, and control real-time meal
            availability.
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
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Meal
          </button>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchData} />}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search menu items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-4 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter menu by category"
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
        </div>

        {loading ? (
          <Loader message="Loading kitchen menu..." />
        ) : filteredMeals.length === 0 ? (
          <EmptyState
            icon={<Utensils size={32} />}
            title="No Meals Found"
            description="Add nutritious meals to your kitchen menu or adjust your search filter."
            actionLabel="Add First Meal"
            onAction={openAdd}
          />
        ) : (
          <div className="space-y-3">
            {filteredMeals.map((meal) => (
              <div
                key={meal.meal_id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 p-4 transition hover:border-blue-200 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3.5">
                  <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                    <Utensils size={20} />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">
                        {meal.meal_name}
                      </h3>
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-blue-700">
                        {meal.category}
                      </span>
                      {meal.dietary_tags && (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                          {meal.dietary_tags}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {kitchenMap.get(meal.kitchen_id) ||
                        `Kitchen #${meal.kitchen_id}`}{" "}
                      ·{" "}
                      <strong className="text-blue-700">
                        ₹{Number(meal.price).toFixed(0)}
                      </strong>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleToggleAvailability(meal)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      meal.availability === 1
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        : "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                    }`}
                  >
                    {meal.availability === 1 ? (
                      <>
                        <CheckCircle2 size={14} /> Available
                      </>
                    ) : (
                      <>
                        <XCircle size={14} /> Unavailable
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => openEdit(meal)}
                    className="rounded-xl p-2 text-blue-600 transition hover:bg-blue-50"
                    aria-label={`Edit ${meal.meal_name}`}
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    onClick={() => setDeleteId(meal.meal_id)}
                    className="rounded-xl p-2 text-red-600 transition hover:bg-red-50"
                    aria-label={`Delete ${meal.meal_name}`}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Meal Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <h2 className="text-lg font-bold text-slate-900">
                {editingId !== null ? "Edit Meal" : "Add New Meal"}
              </h2>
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
                  placeholder="e.g. Steamed Vegetable Khichdi"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Kitchen *
                </label>
                <select
                  name="kitchen_id"
                  value={formData.kitchen_id}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600"
                >
                  <option value="" disabled>
                    Select kitchen
                  </option>
                  {kitchens.map((k) => (
                    <option key={k.kitchen_id} value={k.kitchen_id}>
                      {k.kitchen_name}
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
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600"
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
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600"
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
                  placeholder="e.g. Low Sodium, Diabetic Friendly"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600"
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
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-600"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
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
        title="Delete Meal Item?"
        message="Are you sure you want to remove this meal from the menu?"
        confirmLabel="Delete"
        confirmColor="error"
        loading={submitting}
        onConfirm={handleDelete}
        onClose={() => setDeleteId(null)}
      />
    </div>
  );
}

export default ManageMenu;
