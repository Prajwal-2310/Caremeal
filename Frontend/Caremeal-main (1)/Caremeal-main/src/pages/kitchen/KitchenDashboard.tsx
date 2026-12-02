import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardList,
  Utensils,
  ChefHat,
  Clock,
  CheckCircle2,
  IndianRupee,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import orderService from "../../services/orderService";
import mealService from "../../services/mealService";
import kitchenService from "../../services/kitchenService";
import type { BackendOrderRecord } from "../../types/order.types";
import type { MealRecord } from "../../types/meal.types";
import type { KitchenRecord } from "../../types/kitchen.types";
import { useAuth } from "../../hooks/useAuth";
import StatCard from "../../components/common/StatCard";
import StatusChip from "../../components/common/StatusChip";
import Loader from "../../components/common/Loader";
import ErrorBanner from "../../components/common/ErrorBanner";
import { extractApiErrorMessage } from "../../utils/validation";

function KitchenDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<BackendOrderRecord[]>([]);
  const [meals, setMeals] = useState<MealRecord[]>([]);
  const [kitchens, setKitchens] = useState<KitchenRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const loadData = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      orderService.getAllOrders(),
      mealService.getAllMeals(),
      kitchenService.getAllKitchens(),
    ])
      .then(([ordersData, mealsData, kitchensData]) => {
        if (!active) return;
        setOrders(ordersData);
        setMeals(mealsData);
        setKitchens(kitchensData);
        setError(null);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(extractApiErrorMessage(err, "Failed to load kitchen data."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  const pendingOrders = orders.filter((o) =>
    ["pending", "confirmed"].includes((o.order_status || "").toLowerCase())
  );
  const preparingOrders = orders.filter(
    (o) => (o.order_status || "").toLowerCase() === "preparing"
  );
  const completedRevenue = orders
    .filter((o) => (o.order_status || "").toLowerCase() !== "cancelled")
    .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.order_date).getTime() - new Date(a.order_date).getTime()
    )
    .slice(0, 5);

  if (loading) {
    return <Loader message="Loading kitchen workspace..." />;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Kitchen Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Welcome, {user?.name || "Kitchen Partner"}. Monitor incoming patient
            orders, menu availability, and kitchen performance.
          </p>
        </div>

        <button
          onClick={loadData}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadData} />}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Incoming Orders"
          value={pendingOrders.length}
          icon={<ClipboardList size={22} />}
          subtitle="Awaiting confirmation or prep"
        />
        <StatCard
          title="Currently Preparing"
          value={preparingOrders.length}
          icon={<Clock size={22} />}
          subtitle="In kitchen preparation"
          accentBg="#FEF3C7"
          accentColor="#B45309"
        />
        <StatCard
          title="Menu Items"
          value={meals.length}
          icon={<Utensils size={22} />}
          subtitle={`${meals.filter((m) => m.availability === 1).length} available`}
          accentBg="#E0F2FE"
          accentColor="#0288D1"
        />
        <StatCard
          title="Order Volume"
          value={`₹${completedRevenue.toLocaleString()}`}
          icon={<IndianRupee size={22} />}
          subtitle={`${orders.length} total orders`}
          accentBg="#DCFCE7"
          accentColor="#15803D"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link
          to="/kitchen/orders"
          className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
        >
          <div className="flex items-center gap-3.5">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <ClipboardList size={22} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Incoming Orders
              </h3>
              <p className="text-xs text-slate-500">
                Confirm & update meal preparation
              </p>
            </div>
          </div>
          <ArrowRight
            size={18}
            className="text-slate-400 transition group-hover:text-blue-600"
          />
        </Link>

        <Link
          to="/kitchen/menu"
          className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
        >
          <div className="flex items-center gap-3.5">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Utensils size={22} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Manage Menu</h3>
              <p className="text-xs text-slate-500">
                Add, edit & toggle meal availability
              </p>
            </div>
          </div>
          <ArrowRight
            size={18}
            className="text-slate-400 transition group-hover:text-blue-600"
          />
        </Link>

        <Link
          to="/kitchen/profile"
          className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
        >
          <div className="flex items-center gap-3.5">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <ChefHat size={22} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Kitchen Profile
              </h3>
              <p className="text-xs text-slate-500">
                {kitchens.length} registered kitchen profile(s)
              </p>
            </div>
          </div>
          <ArrowRight
            size={18}
            className="text-slate-400 transition group-hover:text-blue-600"
          />
        </Link>
      </div>

      {/* Recent Kitchen Orders */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Recent Kitchen Orders
            </h2>
            <p className="text-xs text-slate-500">
              Latest orders requiring kitchen attention
            </p>
          </div>
          <Link
            to="/kitchen/orders"
            className="text-xs font-bold text-blue-600 hover:underline"
          >
            View All Orders
          </Link>
        </div>

        <div className="divide-y divide-slate-100">
          {recentOrders.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              <CheckCircle2
                size={34}
                className="mx-auto mb-2 text-slate-300"
              />
              No incoming orders at the moment.
            </div>
          ) : (
            recentOrders.map((order) => (
              <div
                key={order.order_id}
                className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-bold text-blue-700">
                    Order #CM{order.order_id}
                  </p>
                  <p className="text-xs text-slate-500">
                    Patient #{order.patient_id} •{" "}
                    {new Date(order.order_date).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-slate-800">
                    ₹{Number(order.total_amount).toFixed(0)}
                  </span>
                  <StatusChip status={order.order_status} />
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default KitchenDashboard;
