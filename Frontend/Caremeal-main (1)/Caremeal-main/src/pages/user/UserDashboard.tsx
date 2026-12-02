import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Utensils,
  ShoppingBag,
  Users,
  FileHeart,
  ShoppingCart,
  ArrowRight,
  Store,
  RefreshCw,
} from "lucide-react";
import PromoBanner from "./PromoBanner";
import StatCard from "../../components/common/StatCard";
import Loader from "../../components/common/Loader";
import ErrorBanner from "../../components/common/ErrorBanner";
import StatusChip from "../../components/common/StatusChip";
import FoodCard from "../../components/user/FoodCard";
import { useAuth } from "../../hooks/useAuth";
import { useCart } from "../../hooks/useCart";
import { useToast } from "../../hooks/useToast";
import patientService from "../../services/patientService";
import orderService from "../../services/orderService";
import mealService from "../../services/mealService";
import kitchenService from "../../services/kitchenService";
import dietService from "../../services/dietService";
import type { Patient, DietPlan } from "../../types/patient.types";
import type { BackendOrderRecord } from "../../types/order.types";
import type { MealRecord } from "../../types/meal.types";
import type { KitchenRecord } from "../../types/kitchen.types";
import { getMealCategoryImage } from "../../utils/constants";
import { extractApiErrorMessage } from "../../utils/validation";

function UserDashboard() {
  const { user } = useAuth();
  const { cart, addToCart, totalItems } = useCart();
  const { showSuccess } = useToast();
  const navigate = useNavigate();

  const [patients, setPatients] = useState<Patient[]>([]);
  const [orders, setOrders] = useState<BackendOrderRecord[]>([]);
  const [meals, setMeals] = useState<MealRecord[]>([]);
  const [kitchens, setKitchens] = useState<KitchenRecord[]>([]);
  const [dietPlans, setDietPlans] = useState<DietPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const loadDashboard = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      patientService.getMyPatients(),
      orderService.getAllOrders(),
      mealService.getAllMeals(),
      kitchenService.getAllKitchens(),
      dietService.getMyDietPlans(),
    ])
      .then(([patientsData, ordersData, mealsData, kitchensData, plansData]) => {
        if (!active) return;
        setPatients(patientsData);
        setOrders(ordersData);
        setMeals(mealsData);
        setKitchens(kitchensData);
        setDietPlans(plansData);
        setError(null);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            extractApiErrorMessage(err, "Failed to load dashboard data.")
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

  const kitchenMap = new Map<number, string>();
  kitchens.forEach((k) => kitchenMap.set(k.kitchen_id, k.kitchen_name));

  const patientMap = new Map<number, Patient>();
  patients.forEach((p) => patientMap.set(p.patient_id, p));

  const approvedKitchens = kitchens.filter(
    (k) => (k.status || "").toLowerCase() === "approved"
  );

  const featuredMeals = meals.filter((m) => m.availability === 1).slice(0, 3);

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.order_date).getTime() - new Date(a.order_date).getTime()
    )
    .slice(0, 4);

  const handleAddMeal = (meal: MealRecord) => {
    addToCart({
      id: meal.meal_id,
      name: meal.meal_name,
      description: meal.description || "",
      category: meal.category,
      price: Number(meal.price),
      kitchen_id: meal.kitchen_id,
      kitchen_name: kitchenMap.get(meal.kitchen_id),
      dietary_tags: meal.dietary_tags || undefined,
      image: getMealCategoryImage(meal.category),
    });
    showSuccess(`${meal.meal_name} added to cart.`);
  };

  const getCartQuantity = (mealId: number) =>
    cart.find((item) => item.id === mealId)?.quantity || 0;

  if (loading) {
    return <Loader message="Loading your CareMeal dashboard..." />;
  }

  return (
    <div className="space-y-8">
      {/* Header & Refresh */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Welcome back, {user?.name || "Customer"}!
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage admitted patients, prescribed diet plans, and hospital meal
            deliveries.
          </p>
        </div>

        <button
          onClick={loadDashboard}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadDashboard} />}

      {/* Promotional Banner */}
      <PromoBanner />

      {/* Live KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="My Patients"
          value={patients.length}
          icon={<Users size={22} />}
          subtitle="Registered under your account"
        />
        <StatCard
          title="Active Diet Plans"
          value={dietPlans.length}
          icon={<FileHeart size={22} />}
          subtitle="Prescribed clinical diets"
          accentBg="#E0F2FE"
          accentColor="#0288D1"
        />
        <StatCard
          title="Total Orders"
          value={orders.length}
          icon={<ShoppingBag size={22} />}
          subtitle="Meal orders placed"
          accentBg="#DCFCE7"
          accentColor="#15803D"
        />
        <StatCard
          title="Items in Cart"
          value={totalItems}
          icon={<ShoppingCart size={22} />}
          subtitle="Ready for checkout"
          accentBg="#EFF6FF"
          accentColor="#1D4ED8"
        />
      </div>

      {/* Featured Available Meals */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Featured Available Meals
            </h2>
            <p className="text-xs text-slate-500">
              Freshly prepared dishes ready to order from partner kitchens
            </p>
          </div>
          <Link
            to="/user/food-menu"
            className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            Full Menu <ArrowRight size={15} />
          </Link>
        </div>

        {featuredMeals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-blue-200 bg-white p-8 text-center text-sm text-slate-500">
            No available meals listed right now. Please check back shortly.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredMeals.map((meal) => (
              <FoodCard
                key={meal.meal_id}
                meal={meal}
                kitchenName={kitchenMap.get(meal.kitchen_id)}
                quantityInCart={getCartQuantity(meal.meal_id)}
                onAddToCart={handleAddMeal}
                onViewDetails={() => navigate("/user/food-menu")}
              />
            ))}
          </div>
        )}
      </section>

      {/* Approved Kitchens & Recent Orders */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Partner Kitchens */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Store size={18} className="text-blue-600" />
              Partner Kitchens
            </h2>
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700">
              {approvedKitchens.length} Active
            </span>
          </div>

          {approvedKitchens.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">
              No approved partner kitchens available yet.
            </p>
          ) : (
            <div className="space-y-3">
              {approvedKitchens.slice(0, 5).map((k) => (
                <div
                  key={k.kitchen_id}
                  onClick={() => navigate("/user/food-menu")}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition hover:border-blue-200 hover:bg-blue-50/50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {k.kitchen_name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {k.address}
                    </p>
                  </div>
                  <Utensils size={16} className="shrink-0 text-blue-600" />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Orders */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">
              Recent Orders
            </h2>
            <Link
              to="/user/orders"
              className="text-sm font-semibold text-blue-600 hover:underline"
            >
              View All Orders
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="py-10 text-center">
              <ShoppingBag size={38} className="mx-auto text-slate-300" />
              <h3 className="mt-3 text-sm font-semibold text-slate-700">
                No orders placed yet
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Browse the meal menu to place your first patient order.
              </p>
              <Link
                to="/user/food-menu"
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Browse Meals <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentOrders.map((order) => {
                const patient = patientMap.get(order.patient_id);
                return (
                  <div
                    key={order.order_id}
                    className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-sm font-bold text-blue-700">
                        Order #CM{order.order_id}
                      </p>
                      <p className="text-xs text-slate-500">
                        {patient?.patient_name || `Patient #${order.patient_id}`}{" "}
                        • {new Date(order.order_date).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-slate-800">
                        ₹{Number(order.total_amount).toFixed(0)}
                      </span>
                      <StatusChip status={order.order_status} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default UserDashboard;
