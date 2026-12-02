import { useState, useEffect, useCallback } from "react";
import {
  Search,
  Eye,
  X,
  ShoppingBag,
  Clock,
  Truck,
  CheckCircle,
  RefreshCw,
} from "lucide-react";
import orderService from "../../services/orderService";
import userService from "../../services/userService";
import patientService from "../../services/patientService";
import hospitalService from "../../services/hospitalService";
import type {
  BackendOrderRecord,
  OrderItemDetail,
} from "../../types/order.types";
import type { DeliveryStaffUser } from "../../types/user.types";
import type { Hospital, Patient } from "../../types/patient.types";
import { useToast } from "../../hooks/useToast";
import StatCard from "../../components/common/StatCard";
import StatusChip from "../../components/common/StatusChip";
import Loader from "../../components/common/Loader";
import ErrorBanner from "../../components/common/ErrorBanner";
import { extractApiErrorMessage } from "../../utils/validation";

function ManageOrders() {
  const [orders, setOrders] = useState<BackendOrderRecord[]>([]);
  const [deliveryStaff, setDeliveryStaff] = useState<DeliveryStaffUser[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Modal state
  const [selectedOrder, setSelectedOrder] = useState<BackendOrderRecord | null>(
    null
  );
  const [orderItems, setOrderItems] = useState<OrderItemDetail[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState<string>("");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const { showSuccess, showError } = useToast();
  const [reloadTick, setReloadTick] = useState(0);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      orderService.getAllOrders(),
      userService.getDeliveryPersonnel(),
      patientService.getMyPatients(),
      hospitalService.getAllHospitals(),
    ])
      .then(([ordersData, staffData, patientsData, hospitalsData]) => {
        if (!active) return;
        setOrders(ordersData);
        setDeliveryStaff(staffData);
        setPatients(patientsData);
        setHospitals(hospitalsData);
        setError(null);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(extractApiErrorMessage(err, "Failed to load orders."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  const patientMap = new Map(patients.map((p) => [p.patient_id, p]));
  const hospitalMap = new Map(hospitals.map((h) => [h.hospital_id, h]));
  const staffMap = new Map(deliveryStaff.map((s) => [s.user_id, s]));

  const handleViewOrder = async (order: BackendOrderRecord) => {
    setSelectedOrder(order);
    setSelectedStaffId(
      order.delivery_user_id ? String(order.delivery_user_id) : ""
    );
    setLoadingItems(true);
    try {
      const items = await orderService.getOrderItems(order.order_id);
      setOrderItems(items);
    } catch {
      setOrderItems([]);
    } finally {
      setLoadingItems(false);
    }
  };

  const handleUpdateStatus = async (orderId: number, newStatus: string) => {
    setUpdatingStatus(true);
    try {
      await orderService.updateOrderStatus(orderId, newStatus);
      showSuccess(
        `Order #CM${orderId} status updated to ${newStatus.replace(/_/g, " ")}.`
      );
      await fetchData();
      if (selectedOrder && selectedOrder.order_id === orderId) {
        setSelectedOrder({ ...selectedOrder, order_status: newStatus });
      }
    } catch (err: unknown) {
      showError(extractApiErrorMessage(err, "Cannot update order status."));
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAssignDelivery = async (orderId: number) => {
    if (!selectedStaffId) return;
    setUpdatingStatus(true);
    try {
      await orderService.assignDelivery(orderId, Number(selectedStaffId));
      showSuccess("Delivery personnel assigned successfully.");
      await fetchData();
      if (selectedOrder && selectedOrder.order_id === orderId) {
        setSelectedOrder({
          ...selectedOrder,
          delivery_user_id: Number(selectedStaffId),
        });
      }
    } catch (err: unknown) {
      showError(
        extractApiErrorMessage(err, "Could not assign delivery personnel.")
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const patientName =
      patientMap.get(order.patient_id)?.patient_name || "";
    const hospitalName =
      hospitalMap.get(order.hospital_id)?.hospital_name || "";
    const matchesSearch =
      `#CM${order.order_id} ${patientName} ${hospitalName} ${order.order_status}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" ||
      order.order_status.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Manage Orders
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track patient meal deliveries, update workflow status, and assign
            delivery staff.
          </p>
        </div>

        <button
          onClick={fetchData}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchData} />}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Orders"
          value={orders.length}
          icon={<ShoppingBag size={22} />}
        />
        <StatCard
          title="Pending / Confirmed"
          value={
            orders.filter((o) =>
              ["pending", "confirmed"].includes(o.order_status.toLowerCase())
            ).length
          }
          icon={<Clock size={22} />}
          accentBg="#FEF3C7"
          accentColor="#B45309"
        />
        <StatCard
          title="Preparing / In Transit"
          value={
            orders.filter((o) =>
              ["preparing", "out_for_delivery"].includes(
                o.order_status.toLowerCase()
              )
            ).length
          }
          icon={<Truck size={22} />}
          accentBg="#E0F2FE"
          accentColor="#0288D1"
        />
        <StatCard
          title="Delivered"
          value={
            orders.filter((o) => o.order_status.toLowerCase() === "delivered")
              .length
          }
          icon={<CheckCircle size={22} />}
          accentBg="#DCFCE7"
          accentColor="#15803D"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">Live Orders</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Monitor order lifecycle and delivery assignment.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter orders by status"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-600"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="preparing">Preparing</option>
              <option value="out_for_delivery">Out for Delivery</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <div className="relative w-full sm:w-64">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Search orders..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 py-2 pl-10 pr-4 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <Loader message="Loading orders..." />
          ) : (
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4">Order ID</th>
                  <th className="px-5 py-4">Patient & Hospital</th>
                  <th className="px-5 py-4">Date & Time</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Delivery Staff</th>
                  <th className="px-5 py-4 text-center">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((order) => {
                  const patient = patientMap.get(order.patient_id);
                  const hospital = hospitalMap.get(order.hospital_id);
                  const staff = order.delivery_user_id
                    ? staffMap.get(order.delivery_user_id)
                    : null;

                  return (
                    <tr
                      key={order.order_id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 text-sm font-bold text-blue-700">
                        #CM{order.order_id}
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-slate-800">
                          {patient?.patient_name ||
                            `Patient #${order.patient_id}`}
                        </p>
                        <p className="text-xs text-slate-400">
                          {hospital?.hospital_name ||
                            `Hospital #${order.hospital_id}`}
                          {patient?.room_number
                            ? ` • Room: ${patient.room_number}`
                            : ""}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {new Date(order.order_date).toLocaleString()}
                      </td>

                      <td className="px-5 py-4 text-sm font-bold text-slate-800">
                        ₹{Number(order.total_amount).toFixed(0)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusChip status={order.order_status} />
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-700">
                        {staff ? (
                          <span className="inline-flex items-center gap-1.5 font-medium text-blue-700">
                            <Truck size={14} />
                            {staff.name}
                          </span>
                        ) : (
                          <span className="text-xs italic text-slate-400">
                            Unassigned
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4 text-center">
                        <button
                          onClick={() => handleViewOrder(order)}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                        >
                          <Eye size={14} />
                          Manage
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {filteredOrders.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-12 text-center text-sm text-slate-500"
                    >
                      No orders found matching the filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
          Showing {filteredOrders.length} of {orders.length} orders
        </div>
      </div>

      {/* Manage Order Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Order #CM{selectedOrder.order_id} Details
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Placed on {new Date(selectedOrder.order_date).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5 text-sm">
                <div>
                  <span className="block text-xs text-slate-400">Patient</span>
                  <span className="font-semibold text-slate-800">
                    {patientMap.get(selectedOrder.patient_id)?.patient_name ||
                      `#${selectedOrder.patient_id}`}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-400">Hospital</span>
                  <span className="font-semibold text-slate-800">
                    {hospitalMap.get(selectedOrder.hospital_id)
                      ?.hospital_name || `#${selectedOrder.hospital_id}`}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-400">
                    Total Amount
                  </span>
                  <span className="font-bold text-blue-700">
                    ₹{Number(selectedOrder.total_amount).toFixed(0)}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-400">
                    Current Status
                  </span>
                  <StatusChip status={selectedOrder.order_status} />
                </div>
              </div>

              {/* Order items */}
              <div>
                <h4 className="mb-2 text-xs font-bold uppercase text-slate-500">
                  Meals in this Order
                </h4>
                {loadingItems ? (
                  <p className="text-xs text-slate-400">Loading meals...</p>
                ) : orderItems.length === 0 ? (
                  <p className="text-xs italic text-slate-400">
                    No specific meal breakdown found.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                    {orderItems.map((item, idx) => (
                      <div
                        key={item.order_item_id || idx}
                        className="flex items-center justify-between p-2.5 text-sm"
                      >
                        <div>
                          <p className="font-medium text-slate-800">
                            {item.meal_name}
                          </p>
                          <p className="text-xs text-slate-400">
                            Qty: {item.quantity}
                          </p>
                        </div>
                        <span className="font-semibold text-slate-700">
                          ₹{(Number(item.price) * item.quantity).toFixed(0)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Status Workflow Transition */}
              <div className="border-t border-slate-100 pt-3">
                <label className="mb-2 block text-xs font-bold uppercase text-slate-500">
                  Update Order Status
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    "confirmed",
                    "preparing",
                    "out_for_delivery",
                    "delivered",
                    "cancelled",
                  ].map((st) => (
                    <button
                      key={st}
                      disabled={
                        updatingStatus || selectedOrder.order_status === st
                      }
                      onClick={() =>
                        handleUpdateStatus(selectedOrder.order_id, st)
                      }
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                        selectedOrder.order_status === st
                          ? "bg-blue-600 text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                      }`}
                    >
                      {st.replace(/_/g, " ")}
                    </button>
                  ))}
                </div>
              </div>

              {/* Assign Delivery Personnel */}
              <div className="border-t border-slate-100 pt-3">
                <label className="mb-2 block text-xs font-bold uppercase text-slate-500">
                  Assign Delivery Staff
                </label>
                <div className="flex gap-2">
                  <select
                    value={selectedStaffId}
                    onChange={(e) => setSelectedStaffId(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-600"
                  >
                    <option value="">Select active delivery staff</option>
                    {deliveryStaff.map((s) => (
                      <option key={s.user_id} value={s.user_id}>
                        {s.name} ({s.phone || s.email})
                      </option>
                    ))}
                  </select>
                  <button
                    disabled={!selectedStaffId || updatingStatus}
                    onClick={() => handleAssignDelivery(selectedOrder.order_id)}
                    className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    Assign
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-100 p-4">
              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageOrders;
