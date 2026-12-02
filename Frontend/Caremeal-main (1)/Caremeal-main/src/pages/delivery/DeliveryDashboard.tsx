import { useState, useEffect, useCallback } from "react";
import { Truck, Clock, CheckCircle, RefreshCw, MapPin } from "lucide-react";
import orderService from "../../services/orderService";
import type { DeliveryOrderRecord } from "../../types/order.types";
import { useToast } from "../../hooks/useToast";
import StatCard from "../../components/common/StatCard";
import StatusChip from "../../components/common/StatusChip";
import Loader from "../../components/common/Loader";
import ErrorBanner from "../../components/common/ErrorBanner";
import { extractApiErrorMessage } from "../../utils/validation";

export type { DeliveryOrderRecord };

export default function DeliveryDashboard() {
  const [orders, setOrders] = useState<DeliveryOrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const { showSuccess, showError } = useToast();
  const [reloadTick, setReloadTick] = useState(0);

  const fetchAssignedDeliveries = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    orderService
      .getMyDeliveries()
      .then((data) => {
        if (!active) return;
        setOrders(data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            extractApiErrorMessage(err, "Failed to load assigned orders.")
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

  const handleUpdateStatus = async (
    orderId: number,
    nextStatus: "out_for_delivery" | "delivered"
  ) => {
    setUpdatingId(orderId);
    try {
      await orderService.updateOrderStatus(orderId, nextStatus);
      showSuccess(
        `Order #CM${orderId} marked as ${nextStatus.replace(/_/g, " ")}.`
      );
      await fetchAssignedDeliveries();
    } catch (err: unknown) {
      showError(extractApiErrorMessage(err, "Could not update order status."));
    } finally {
      setUpdatingId(null);
    }
  };

  const pendingDelivery = orders.filter((o) =>
    ["preparing", "confirmed", "out_for_delivery"].includes(
      o.order_status.toLowerCase()
    )
  ).length;
  const completedDelivery = orders.filter(
    (o) => o.order_status.toLowerCase() === "delivered"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Delivery Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View your assigned meal orders and update hospital delivery
            fulfillment.
          </p>
        </div>

        <button
          onClick={fetchAssignedDeliveries}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <ErrorBanner message={error} onRetry={fetchAssignedDeliveries} />
      )}

      {/* Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Assigned"
          value={orders.length}
          icon={<Truck size={22} />}
        />
        <StatCard
          title="Active / In Transit"
          value={pendingDelivery}
          icon={<Clock size={22} />}
          accentBg="#E0F2FE"
          accentColor="#0288D1"
        />
        <StatCard
          title="Completed Deliveries"
          value={completedDelivery}
          icon={<CheckCircle size={22} />}
          accentBg="#DCFCE7"
          accentColor="#15803D"
        />
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <h2 className="font-bold text-slate-900">
            My Assigned Delivery Orders
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Patient hospital drop-off destinations and quick status actions.
          </p>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <Loader message="Loading assigned orders..." />
          ) : orders.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              No delivery orders assigned to you currently.
            </div>
          ) : (
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4">Order ID</th>
                  <th className="px-5 py-4">Patient</th>
                  <th className="px-5 py-4">Hospital & Room</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-center">Fulfillment Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => {
                  const status = order.order_status.toLowerCase();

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
                          {order.patient_name}
                        </p>
                        <p className="text-xs text-slate-400">
                          {new Date(order.order_date).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="flex items-center gap-1 text-sm text-slate-700">
                          <MapPin size={13} className="text-blue-600" />
                          {order.hospital_name}
                        </p>
                        <p className="text-xs text-slate-400">
                          Room / Bed: {order.room_number || "Gen Ward"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <StatusChip status={order.order_status} />
                      </td>

                      <td className="px-5 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {(status === "preparing" || status === "confirmed") && (
                            <button
                              disabled={updatingId === order.order_id}
                              onClick={() =>
                                handleUpdateStatus(
                                  order.order_id,
                                  "out_for_delivery"
                                )
                              }
                              className="rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-blue-700 disabled:opacity-50"
                            >
                              Pick Up & Dispatch
                            </button>
                          )}

                          {status === "out_for_delivery" && (
                            <button
                              disabled={updatingId === order.order_id}
                              onClick={() =>
                                handleUpdateStatus(order.order_id, "delivered")
                              }
                              className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                            >
                              Mark Delivered
                            </button>
                          )}

                          {status === "delivered" && (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                              <CheckCircle size={14} />
                              Delivered
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
