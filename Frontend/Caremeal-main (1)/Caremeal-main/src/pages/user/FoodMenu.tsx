import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Chip,
  Box,
  Typography,
} from "@mui/material";
import {
  Search,
  ShoppingCart,
  Utensils,
  RefreshCw,
  Store,
  Plus,
} from "lucide-react";
import type { FoodItem } from "../../components/CartContext";
import { useCart } from "../../hooks/useCart";
import { useToast } from "../../hooks/useToast";
import mealService from "../../services/mealService";
import kitchenService from "../../services/kitchenService";
import type { MealRecord } from "../../types/meal.types";
import type { KitchenRecord } from "../../types/kitchen.types";
import FoodCard from "../../components/user/FoodCard";
import Loader from "../../components/common/Loader";
import ErrorBanner from "../../components/common/ErrorBanner";
import EmptyState from "../../components/common/EmptyState";
import { getMealCategoryImage } from "../../utils/constants";
import { extractApiErrorMessage } from "../../utils/validation";

const CATEGORIES = [
  "All",
  "Breakfast",
  "Lunch",
  "Dinner",
  "Juice",
  "Snacks",
  "Other",
];

function FoodMenu() {
  const [meals, setMeals] = useState<MealRecord[]>([]);
  const [kitchens, setKitchens] = useState<KitchenRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedKitchenId, setSelectedKitchenId] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  const [detailMeal, setDetailMeal] = useState<MealRecord | null>(null);

  const navigate = useNavigate();
  const { cart, addToCart, totalItems } = useCart();
  const { showSuccess } = useToast();
  const [reloadTick, setReloadTick] = useState(0);

  const fetchMenuData = useCallback(() => {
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
          setError(extractApiErrorMessage(err, "Failed to load meal menu."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  const kitchenMap = useMemo(() => {
    const map = new Map<number, KitchenRecord>();
    kitchens.forEach((k) => map.set(k.kitchen_id, k));
    return map;
  }, [kitchens]);

  const approvedKitchens = useMemo(
    () =>
      kitchens.filter((k) => (k.status || "").toLowerCase() === "approved"),
    [kitchens]
  );

  const filteredMeals = useMemo(() => {
    const query = search.trim().toLowerCase();

    const list = meals.filter((meal) => {
      const kitchenName =
        kitchenMap.get(meal.kitchen_id)?.kitchen_name?.toLowerCase() || "";
      const matchesCategory =
        selectedCategory === "All" ||
        meal.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesKitchen =
        selectedKitchenId === "all" ||
        String(meal.kitchen_id) === selectedKitchenId;
      const matchesAvailability =
        availabilityFilter === "all" ||
        (availabilityFilter === "available" && meal.availability === 1);
      const matchesSearch =
        !query ||
        meal.meal_name.toLowerCase().includes(query) ||
        (meal.description || "").toLowerCase().includes(query) ||
        (meal.dietary_tags || "").toLowerCase().includes(query) ||
        kitchenName.includes(query);

      return (
        matchesCategory &&
        matchesKitchen &&
        matchesAvailability &&
        matchesSearch
      );
    });

    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sortBy === "price_desc") {
      return [...list].sort((a, b) => Number(b.price) - Number(a.price));
    }
    if (sortBy === "name_asc") {
      return [...list].sort((a, b) => a.meal_name.localeCompare(b.meal_name));
    }
    return list;
  }, [
    meals,
    kitchenMap,
    search,
    selectedCategory,
    selectedKitchenId,
    availabilityFilter,
    sortBy,
  ]);

  const handleAddToCart = (meal: MealRecord) => {
    const item: FoodItem = {
      id: meal.meal_id,
      name: meal.meal_name,
      description: meal.description || "",
      category: meal.category,
      price: Number(meal.price),
      kitchen_id: meal.kitchen_id,
      kitchen_name: kitchenMap.get(meal.kitchen_id)?.kitchen_name,
      dietary_tags: meal.dietary_tags || undefined,
      image: getMealCategoryImage(meal.category),
    };
    addToCart(item);
    showSuccess(`${meal.meal_name} added to your meal cart.`);
  };

  const getCartQuantity = (mealId: number) =>
    cart.find((item) => item.id === mealId)?.quantity || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Clinical Food Menu
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Nutritious, diet-conscious meals freshly prepared by approved
            partner kitchens.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchMenuData}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
            aria-label="Refresh menu"
          >
            <RefreshCw size={16} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            onClick={() => navigate("/user/cart")}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
          >
            <ShoppingCart size={18} />
            <span>Cart</span>
            {totalItems > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-xs font-extrabold text-blue-700">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchMenuData} />}

      {/* Search & Controls */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search meals, dietary tags, or kitchen..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={selectedKitchenId}
            onChange={(e) => setSelectedKitchenId(e.target.value)}
            aria-label="Filter by kitchen"
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-600"
          >
            <option value="all">All Kitchens</option>
            {approvedKitchens.map((k) => (
              <option key={k.kitchen_id} value={k.kitchen_id}>
                {k.kitchen_name}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              aria-label="Filter by availability"
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-600"
            >
              <option value="all">All Status</option>
              <option value="available">Available</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort meals"
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-600"
            >
              <option value="default">Sort: Default</option>
              <option value="price_asc">Price: Low–High</option>
              <option value="price_desc">Price: High–Low</option>
              <option value="name_asc">Name: A–Z</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-xl px-4 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-blue-600 text-white shadow-sm"
                    : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Menu Grid */}
      {loading ? (
        <Loader message="Loading fresh dietary meals..." />
      ) : filteredMeals.length === 0 ? (
        <EmptyState
          icon={<Utensils size={32} />}
          title="No Matching Meals Found"
          description="Try clearing your search keywords or selecting a different category or kitchen filter."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch("");
            setSelectedCategory("All");
            setSelectedKitchenId("all");
            setAvailabilityFilter("all");
            setSortBy("default");
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMeals.map((meal) => (
            <FoodCard
              key={meal.meal_id}
              meal={meal}
              kitchenName={kitchenMap.get(meal.kitchen_id)?.kitchen_name}
              quantityInCart={getCartQuantity(meal.meal_id)}
              onAddToCart={handleAddToCart}
              onViewDetails={setDetailMeal}
            />
          ))}
        </div>
      )}

      {/* Meal Details Dialog */}
      <Dialog
        open={Boolean(detailMeal)}
        onClose={() => setDetailMeal(null)}
        maxWidth="sm"
        fullWidth
      >
        {detailMeal && (
          <>
            <Box sx={{ position: "relative", height: 220, overflow: "hidden" }}>
              <img
                src={getMealCategoryImage(detailMeal.category)}
                alt={detailMeal.meal_name}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </Box>
            <DialogTitle sx={{ fontWeight: 800, pb: 1 }}>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                gap={2}
              >
                <span>{detailMeal.meal_name}</span>
                <Chip
                  label={
                    detailMeal.availability === 1 ? "Available" : "Unavailable"
                  }
                  color={detailMeal.availability === 1 ? "success" : "error"}
                  size="small"
                />
              </Box>
            </DialogTitle>
            <DialogContent dividers>
              <Box display="flex" flexWrap="wrap" gap={1} mb={2}>
                <Chip
                  label={detailMeal.category}
                  size="small"
                  sx={{ textTransform: "capitalize" }}
                />
                {detailMeal.dietary_tags && (
                  <Chip
                    label={detailMeal.dietary_tags}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                )}
              </Box>

              <Typography variant="body2" color="text.secondary" mb={2.5}>
                {detailMeal.description ||
                  "Nutritious clinical hospital meal prepared under strict hygiene standards."}
              </Typography>

              {kitchenMap.get(detailMeal.kitchen_id) && (
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2.5,
                    backgroundColor: "#EFF6FF",
                    border: "1px solid #DBEAFE",
                  }}
                >
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    color="primary.main"
                    display="flex"
                    alignItems="center"
                    gap={0.8}
                  >
                    <Store size={14} />
                    PREPARED BY PARTNER KITCHEN
                  </Typography>
                  <Typography variant="body2" fontWeight={700} mt={0.5}>
                    {kitchenMap.get(detailMeal.kitchen_id)?.kitchen_name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {kitchenMap.get(detailMeal.kitchen_id)?.address}
                  </Typography>
                </Box>
              )}
            </DialogContent>
            <DialogActions
              sx={{ px: 3, py: 2, justifyContent: "space-between" }}
            >
              <Typography variant="h5" fontWeight={800} color="primary.main">
                ₹{Number(detailMeal.price).toFixed(0)}
              </Typography>
              <Box display="flex" gap={1}>
                <Button color="inherit" onClick={() => setDetailMeal(null)}>
                  Close
                </Button>
                <Button
                  variant="contained"
                  disabled={detailMeal.availability !== 1}
                  startIcon={<Plus size={16} />}
                  onClick={() => {
                    handleAddToCart(detailMeal);
                    setDetailMeal(null);
                  }}
                >
                  Add to Cart
                </Button>
              </Box>
            </DialogActions>
          </>
        )}
      </Dialog>
    </div>
  );
}

export default FoodMenu;
