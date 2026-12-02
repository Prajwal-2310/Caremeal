import { useState, useEffect, useCallback } from "react";
import { Search, MapPin, Eye, X, RefreshCw } from "lucide-react";
import orderService from "../../services/orderService";
import type {
  DeliveryOrderRecord,
  OrderItemDetail,
} from "../../types/order.types";
import { useToast } from "../../hooks/useToast";
import StatusChip from "../../components/common/StatusChip";
import Loader from "../../components/common/Loader";
import ErrorBanner from "../../components/common/ErrorBanner";
import { extractApiErrorMessage } from "../../utils/validation";

export default function AssignedOrders() {
  const [orders, setOrders] = useState<DeliveryOrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrder, setSelectedOrder] =
    useState<DeliveryOrderRecord | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItemDetail[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const { showSuccess, showError } = useToast();
  const [reloadTick, setReloadTick] = useState(0);

  const fetchOrders = useCallback(() => {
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

  const handleViewDetails = async (order: DeliveryOrderRecord) => {
    setSelectedOrder(order);
    setLoadingItems(true);
    try {
      const details = await orderService.getDeliveryDetails(order.order_id);
      setOrderItems(details.items);
    } catch {
      setOrderItems([]);
    } finally {
      setLoadingItems(false);
    }
  };

  const handleUpdateStatus = async (
    orderId: number,
    nextStatus: "out_for_delivery" | "delivered"
  ) => {
    setUpdatingId(orderId);
    try {
      await orderService.updateOrderStatus(orderId, nextStatus);
      showSuccess(
        `Order #CM${orderId} updated to ${nextStatus.replace(/_/g, " ")}.`
      );
      await fetchOrders();
      if (selectedOrder && selectedOrder.order_id === orderId) {
        setSelectedOrder({ ...selectedOrder, order_status: nextStatus });
      }
    } catch (err: unknown) {
      showError(extractApiErrorMessage(err, "Could not update status."));
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = orders.filter((o) =>
    `#CM${o.order_id} ${o.patient_name} ${o.hospital_name} ${o.room_number || ""}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            My Assigned Delivery Orders
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Hospital drop-off directions and itemized patient meal breakdown.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchOrders} />}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">Assigned Orders List</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Pick up from partner kitchen and deliver to patient room.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search orders, room..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <Loader message="Loading orders..." />
          ) : filteredOrders.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              No matching delivery orders assigned.
            </div>
          ) : (
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4">Order ID</th>
                  <th className="px-5 py-4">Patient & Room</th>
                  <th className="px-5 py-4">Hospital Destination</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-center">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((order) => (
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
                        Room: {order.room_number || "Gen Ward"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-700">
                      <p className="font-medium">{order.hospital_name}</p>
                      <p className="text-xs text-slate-400">{order.address}</p>
                    </td>

                    <td className="px-5 py-4">
                      <StatusChip status={order.order_status} />
                    </td>

                    <td className="px-5 py-4 text-center">
                      <button
                        onClick={() => handleViewDetails(order)}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                      >
                        <Eye size={14} />
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Delivery Details: #CM{selectedOrder.order_id}
                </h2>
                <p className="text-xs text-slate-500">
                  Patient: {selectedOrder.patient_name} • Room:{" "}
                  {selectedOrder.room_number || "General"}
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
              <div className="space-y-1 rounded-xl bg-slate-50 p-3.5 text-sm">
                <p className="font-semibold text-slate-800">
                  {selectedOrder.hospital_name}
                </p>
                <p className="flex items-center gap-1 text-xs text-slate-500">
                  <MapPin size={13} className="text-blue-600" />
                  {selectedOrder.address}
                </p>
                <p className="pt-1 text-xs text-slate-500">
                  Order Total:{" "}
                  <strong className="text-blue-700">
                    ₹{Number(selectedOrder.total_amount).toFixed(0)}
                  </strong>
                </p>
              </div>

              <div>
                <h4 className="mb-2 text-xs font-bold uppercase text-slate-500">
                  Meal Items in Box
                </h4>
                {loadingItems ? (
                  <p className="text-xs text-slate-400">
                    Loading box contents...
                  </p>
                ) : orderItems.length === 0 ? (
                  <p className="text-xs italic text-slate-400">
                    Standard Diet Meal Box
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                    {orderItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2.5 text-sm"
                      >
                        <span className="font-medium text-slate-800">
                          {item.meal_name}
                        </span>
                        <span className="rounded-lg bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                          Qty: {item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <StatusChip status={selectedOrder.order_status} />

                <div className="flex gap-2">
                  {(selectedOrder.order_status.toLowerCase() === "preparing" ||
                    selectedOrder.order_status.toLowerCase() ===
                      "confirmed") && (
                    <button
                      disabled={updatingId === selectedOrder.order_id}
                      onClick={() =>
                        handleUpdateStatus(
                          selectedOrder.order_id,
                          "out_for_delivery"
                        )
                      }
                      className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                    >
                      Pick Up & Dispatch
                    </button>
                  )}

                  {selectedOrder.order_status.toLowerCase() ===
                    "out_for_delivery" && (
                    <button
                      disabled={updatingId === selectedOrder.order_id}
                      onClick={() =>
                        handleUpdateStatus(selectedOrder.order_id, "delivered")
                      }
                      className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      Mark as Delivered
                    </button>
                  )}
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
