import { useState, useEffect, useCallback } from "react";
import {
  ClipboardList,
  Clock,
  CheckCircle,
  RefreshCw,
  Eye,
  X,
  Search,
} from "lucide-react";
import orderService from "../../services/orderService";
import patientService from "../../services/patientService";
import hospitalService from "../../services/hospitalService";
import type {
  BackendOrderRecord,
  OrderItemDetail,
} from "../../types/order.types";
import type { Hospital, Patient } from "../../types/patient.types";
import { useToast } from "../../hooks/useToast";
import StatCard from "../../components/common/StatCard";
import StatusChip from "../../components/common/StatusChip";
import Loader from "../../components/common/Loader";
import ErrorBanner from "../../components/common/ErrorBanner";
import EmptyState from "../../components/common/EmptyState";
import { extractApiErrorMessage } from "../../utils/validation";

function IncomingOrders() {
  const [orders, setOrders] = useState<BackendOrderRecord[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const [detailOrder, setDetailOrder] = useState<BackendOrderRecord | null>(
    null
  );
  const [orderItems, setOrderItems] = useState<OrderItemDetail[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);

  const { showSuccess, showError } = useToast();
  const [reloadTick, setReloadTick] = useState(0);

  const fetchOrders = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      orderService.getAllOrders(),
      patientService.getMyPatients(),
      hospitalService.getAllHospitals(),
    ])
      .then(([ordersData, patientsData, hospitalsData]) => {
        if (!active) return;
        setOrders(ordersData);
        setPatients(patientsData);
        setHospitals(hospitalsData);
        setError(null);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            extractApiErrorMessage(err, "Failed to load incoming orders.")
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

  const patientMap = new Map(patients.map((p) => [p.patient_id, p]));
  const hospitalMap = new Map(hospitals.map((h) => [h.hospital_id, h]));

  const handleViewItems = async (order: BackendOrderRecord) => {
    setDetailOrder(order);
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

  const handleUpdateStatus = async (orderId: number, nextStatus: string) => {
    setUpdatingId(orderId);
    try {
      await orderService.updateOrderStatus(orderId, nextStatus);
      showSuccess(
        `Order #CM${orderId} updated to ${nextStatus.replace(/_/g, " ")}.`
      );
      await fetchOrders();
      if (detailOrder && detailOrder.order_id === orderId) {
        setDetailOrder({ ...detailOrder, order_status: nextStatus });
      }
    } catch (err: unknown) {
      showError(extractApiErrorMessage(err, "Could not update order status."));
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = orders
    .filter((o) => {
      const patientName = patientMap.get(o.patient_id)?.patient_name || "";
      const hospitalName = hospitalMap.get(o.hospital_id)?.hospital_name || "";
      const matchesSearch = `#CM${o.order_id} ${patientName} ${hospitalName}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesStatus =
        statusFilter === "all" ||
        o.order_status.toLowerCase() === statusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    })
    .sort(
      (a, b) =>
        new Date(b.order_date).getTime() - new Date(a.order_date).getTime()
    );

  const pendingCount = orders.filter((o) =>
    ["pending", "confirmed"].includes(o.order_status.toLowerCase())
  ).length;
  const preparingCount = orders.filter(
    (o) => o.order_status.toLowerCase() === "preparing"
  ).length;
  const readyOrDeliveredCount = orders.filter((o) =>
    ["out_for_delivery", "delivered"].includes(o.order_status.toLowerCase())
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Incoming Kitchen Orders
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Confirm new patient orders, update preparation progress, and ready
            for dispatch.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchOrders} />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Pending / Confirmed"
          value={pendingCount}
          icon={<ClipboardList size={22} />}
        />
        <StatCard
          title="Preparing"
          value={preparingCount}
          icon={<Clock size={22} />}
          accentBg="#FEF3C7"
          accentColor="#B45309"
        />
        <StatCard
          title="Dispatched / Delivered"
          value={readyOrDeliveredCount}
          icon={<CheckCircle size={22} />}
          accentBg="#DCFCE7"
          accentColor="#15803D"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-base font-bold text-slate-900">
            Order Queue ({filteredOrders.length})
          </h2>

          <div className="flex flex-wrap gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter kitchen orders"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-600"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="preparing">Preparing</option>
              <option value="out_for_delivery">Out for Delivery</option>
              <option value="delivered">Delivered</option>
            </select>

            <div className="relative w-full sm:w-64">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Search order, patient..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-4 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <Loader message="Loading incoming orders..." />
        ) : filteredOrders.length === 0 ? (
          <EmptyState
            icon={<ClipboardList size={32} />}
            title="No Orders in Queue"
            description="Incoming patient meal orders will appear here when placed."
          />
        ) : (
          <div className="space-y-3">
            {filteredOrders.map((order) => {
              const patient = patientMap.get(order.patient_id);
              const hospital = hospitalMap.get(order.hospital_id);
              const status = order.order_status.toLowerCase();

              return (
                <div
                  key={order.order_id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 p-4 transition hover:border-blue-200 hover:bg-blue-50/20 md:flex-row md:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="text-base font-extrabold text-blue-700">
                        Order #CM{order.order_id}
                      </h3>
                      <StatusChip status={order.order_status} />
                    </div>
                    <p className="mt-1 text-sm font-medium text-slate-800">
                      Patient:{" "}
                      {patient?.patient_name || `Patient #${order.patient_id}`}
                      {patient?.room_number
                        ? ` (Room ${patient.room_number})`
                        : ""}
                    </p>
                    <p className="text-xs text-slate-500">
                      {hospital?.hospital_name ||
                        `Hospital #${order.hospital_id}`}{" "}
                      • ₹{Number(order.total_amount).toFixed(0)} •{" "}
                      {new Date(order.order_date).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => handleViewItems(order)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Eye size={14} />
                      View Items
                    </button>

                    {status === "pending" && (
                      <button
                        disabled={updatingId === order.order_id}
                        onClick={() =>
                          handleUpdateStatus(order.order_id, "confirmed")
                        }
                        className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-700 disabled:opacity-50"
                      >
                        Confirm Order
                      </button>
                    )}

                    {status === "confirmed" && (
                      <button
                        disabled={updatingId === order.order_id}
                        onClick={() =>
                          handleUpdateStatus(order.order_id, "preparing")
                        }
                        className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-amber-700 disabled:opacity-50"
                      >
                        Start Preparing
                      </button>
                    )}

                    {status === "preparing" && (
                      <button
                        disabled={updatingId === order.order_id}
                        onClick={() =>
                          handleUpdateStatus(order.order_id, "out_for_delivery")
                        }
                        className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                      >
                        Ready / Dispatch
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Order Items Modal */}
      {detailOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Order #CM{detailOrder.order_id} Items
                </h3>
                <p className="text-xs text-slate-500">
                  Patient:{" "}
                  {patientMap.get(detailOrder.patient_id)?.patient_name ||
                    `#${detailOrder.patient_id}`}
                </p>
              </div>
              <button
                onClick={() => setDetailOrder(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-5 space-y-3">
              {loadingItems ? (
                <p className="text-xs text-slate-400">Loading order items...</p>
              ) : orderItems.length === 0 ? (
                <p className="text-xs italic text-slate-400">
                  No itemized meal list returned for this order.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {orderItems.map((item, idx) => (
                    <div
                      key={item.order_item_id || idx}
                      className="flex items-center justify-between p-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-slate-800">
                          {item.meal_name}
                        </p>
                        <p className="text-xs text-slate-500">
                          Qty: {item.quantity}
                        </p>
                      </div>
                      <span className="font-bold text-blue-700">
                        ₹{(Number(item.price) * item.quantity).toFixed(0)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end border-t border-slate-100 p-4">
              <button
                onClick={() => setDetailOrder(null)}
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

export default IncomingOrders;
