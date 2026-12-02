import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Hospital,
  Utensils,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Activity,
  RefreshCw,
  IndianRupee,
  BellRing,
  ArrowRight,
  Truck,
  ChefHat,
  UserCheck,
} from "lucide-react";
import userService from "../../services/userService";
import patientService from "../../services/patientService";
import hospitalService from "../../services/hospitalService";
import kitchenService from "../../services/kitchenService";
import mealService from "../../services/mealService";
import orderService from "../../services/orderService";
import type { UserRecord } from "../../types/user.types";
import type { Patient, Hospital as HospitalType } from "../../types/patient.types";
import type { KitchenRecord } from "../../types/kitchen.types";
import type { MealRecord } from "../../types/meal.types";
import type { BackendOrderRecord } from "../../types/order.types";
import StatCard from "../../components/common/StatCard";
import StatusChip from "../../components/common/StatusChip";
import Loader from "../../components/common/Loader";
import ErrorBanner from "../../components/common/ErrorBanner";
import { extractApiErrorMessage } from "../../utils/validation";

function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [users, setUsers] = useState<UserRecord[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [hospitals, setHospitals] = useState<HospitalType[]>([]);
  const [kitchens, setKitchens] = useState<KitchenRecord[]>([]);
  const [meals, setMeals] = useState<MealRecord[]>([]);
  const [orders, setOrders] = useState<BackendOrderRecord[]>([]);
  const [reloadTick, setReloadTick] = useState(0);

  const fetchDashboardData = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      userService.getAllUsers(),
      patientService.getMyPatients(),
      hospitalService.getAllHospitals(),
      kitchenService.getAllKitchens(),
      mealService.getAllMeals(),
      orderService.getAllOrders(),
    ])
      .then(
        ([
          usersData,
          patientsData,
          hospitalsData,
          kitchensData,
          mealsData,
          ordersData,
        ]) => {
          if (!active) return;
          setUsers(usersData);
          setPatients(patientsData);
          setHospitals(hospitalsData);
          setKitchens(kitchensData);
          setMeals(mealsData);
          setOrders(ordersData);
          setError(null);
        }
      )
      .catch((err: unknown) => {
        if (active) {
          setError(
            extractApiErrorMessage(
              err,
              "Failed to load admin dashboard statistics. Ensure backend is running."
            )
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

  const patientMap = new Map(patients.map((p) => [p.patient_id, p.patient_name]));
  const hospitalMap = new Map(
    hospitals.map((h) => [h.hospital_id, h.hospital_name])
  );

  const approvedKitchens = kitchens.filter(
    (k) => (k.status || "").toLowerCase() === "approved"
  );
  const pendingKitchens = kitchens.filter(
    (k) => (k.status || "").toLowerCase() === "pending"
  );

  const totalRevenue = orders
    .filter((o) => (o.order_status || "").toLowerCase() !== "cancelled")
    .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  const pendingOrdersCount = orders.filter((o) =>
    ["pending", "confirmed"].includes((o.order_status || "").toLowerCase())
  ).length;
  const activeOrdersCount = orders.filter((o) =>
    ["preparing", "out_for_delivery"].includes(
      (o.order_status || "").toLowerCase()
    )
  ).length;
  const deliveredOrdersCount = orders.filter(
    (o) => (o.order_status || "").toLowerCase() === "delivered"
  ).length;

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.order_date).getTime() - new Date(a.order_date).getTime()
    )
    .slice(0, 5);

  const recentUsers = [...users].slice(-5).reverse();

  const quickLinks = [
    { label: "Manage Users", path: "/admin/users", icon: Users },
    { label: "Approve Kitchens", path: "/admin/kitchens", icon: ChefHat },
    { label: "Manage Meals", path: "/admin/meals", icon: Utensils },
    { label: "Manage Orders", path: "/admin/orders", icon: ShoppingBag },
    { label: "Hospitals", path: "/admin/hospitals", icon: Hospital },
    { label: "Delivery Staff", path: "/admin/delivery", icon: Truck },
  ];

  if (loading) {
    return <Loader message="Loading CareMeal platform analytics..." />;
  }

  if (error) {
    return <ErrorBanner message={error} onRetry={fetchDashboardData} />;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Admin Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time platform metrics across users, kitchens, meals, and
            hospital orders.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchDashboardData}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-700">
            <Activity size={15} />
            Live Backend Data
          </span>
        </div>
      </div>

      {/* Pending Kitchen Approval Notification Banner */}
      {pendingKitchens.length > 0 && (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-amber-100 p-2.5 text-amber-700">
              <BellRing size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-amber-900">
                {pendingKitchens.length} Partner Kitchen
                {pendingKitchens.length > 1 ? "s" : ""} Awaiting Approval
              </h3>
              <p className="text-xs text-amber-800">
                Review and approve pending kitchen applications so their menus
                can go live for patients.
              </p>
            </div>
          </div>
          <Link
            to="/admin/kitchens"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-amber-700"
          >
            Review Kitchens <ArrowRight size={14} />
          </Link>
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Registered Users"
          value={users.length.toLocaleString()}
          icon={<Users size={22} />}
          subtitle={`${patients.length} admitted patients`}
          badge="Accounts"
        />
        <StatCard
          title="Partner Kitchens"
          value={kitchens.length.toLocaleString()}
          icon={<ChefHat size={22} />}
          subtitle={`${approvedKitchens.length} approved · ${pendingKitchens.length} pending`}
          accentBg="#E0F2FE"
          accentColor="#0288D1"
        />
        <StatCard
          title="Menu Meals"
          value={meals.length.toLocaleString()}
          icon={<Utensils size={22} />}
          subtitle={`${meals.filter((m) => m.availability === 1).length} currently available`}
          accentBg="#EFF6FF"
          accentColor="#1D4ED8"
        />
        <StatCard
          title="Order Revenue"
          value={`₹${totalRevenue.toLocaleString()}`}
          icon={<IndianRupee size={22} />}
          subtitle={`Across ${orders.length} total orders`}
          accentBg="#DCFCE7"
          accentColor="#15803D"
        />
      </div>

      {/* Order Lifecycle Breakdown */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
            <Clock size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Pending / Confirmed
            </p>
            <h3 className="text-2xl font-extrabold text-slate-900">
              {pendingOrdersCount}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <Truck size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Preparing / In Transit
            </p>
            <h3 className="text-2xl font-extrabold text-slate-900">
              {activeOrdersCount}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Delivered Orders
            </p>
            <h3 className="text-2xl font-extrabold text-slate-900">
              {deliveredOrdersCount}
            </h3>
          </div>
        </div>
      </div>

      {/* Quick Management Navigation */}
      <section>
        <h2 className="mb-3 text-base font-bold text-slate-900">
          Quick Management
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50/50"
              >
                <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                  <Icon size={20} />
                </div>
                <span className="text-xs font-bold text-slate-700">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Orders & Recent Registrations */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Orders Table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Recent Orders
              </h2>
              <p className="text-xs text-slate-500">
                Latest clinical meal orders placed on the platform
              </p>
            </div>
            <Link
              to="/admin/orders"
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Manage All
            </Link>
          </div>

          <div className="overflow-x-auto">
            {recentOrders.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                No orders recorded yet.
              </div>
            ) : (
              <table className="w-full min-w-[600px] text-left">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Order ID</th>
                    <th className="px-5 py-3.5">Patient</th>
                    <th className="px-5 py-3.5">Hospital</th>
                    <th className="px-5 py-3.5">Amount</th>
                    <th className="px-5 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {recentOrders.map((order) => (
                    <tr key={order.order_id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5 font-bold text-blue-700">
                        #CM{order.order_id}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-800">
                        {patientMap.get(order.patient_id) ||
                          `Patient #${order.patient_id}`}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {hospitalMap.get(order.hospital_id) ||
                          `Hospital #${order.hospital_id}`}
                      </td>
                      <td className="px-5 py-3.5 font-bold text-slate-800">
                        ₹{Number(order.total_amount).toFixed(0)}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusChip status={order.order_status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* Recent Registrations */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Recent Registrations
              </h2>
              <p className="text-xs text-slate-500">Latest user accounts</p>
            </div>
            <Link
              to="/admin/users"
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              View Users
            </Link>
          </div>

          <div className="divide-y divide-slate-100 p-2">
            {recentUsers.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No registered users found.
              </div>
            ) : (
              recentUsers.map((u) => (
                <div
                  key={u.user_id}
                  className="flex items-center justify-between gap-3 rounded-xl p-3 hover:bg-slate-50"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                      <UserCheck size={17} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {u.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {u.email}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-blue-700">
                    {u.role}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default AdminDashboard;
