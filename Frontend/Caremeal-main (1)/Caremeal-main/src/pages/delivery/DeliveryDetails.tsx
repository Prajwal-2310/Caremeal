import { useState, useEffect, useCallback } from "react";
import { Search, PackageCheck, RefreshCw } from "lucide-react";
import orderService from "../../services/orderService";
import type { DeliveryOrderRecord } from "../../types/order.types";
import Loader from "../../components/common/Loader";
import ErrorBanner from "../../components/common/ErrorBanner";
import { extractApiErrorMessage } from "../../utils/validation";

export default function DeliveryDetails() {
  const [deliveries, setDeliveries] = useState<DeliveryOrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  const fetchHistory = useCallback(() => {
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
        setDeliveries(
          data.filter((d) => d.order_status.toLowerCase() === "delivered")
        );
        setError(null);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            extractApiErrorMessage(err, "Failed to load delivery history.")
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

  const filteredDeliveries = deliveries.filter((d) =>
    `#CM${d.order_id} ${d.patient_name} ${d.hospital_name} ${d.room_number || ""}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Delivery History
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Log of successfully completed hospital room deliveries.
          </p>
        </div>

        <button
          onClick={fetchHistory}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchHistory} />}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">Completed Drop-offs</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              History of delivered patient meals.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search completed orders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <Loader message="Loading delivery history..." />
          ) : filteredDeliveries.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              No delivered orders found in your history log.
            </div>
          ) : (
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4">Order ID</th>
                  <th className="px-5 py-4">Patient</th>
                  <th className="px-5 py-4">Hospital Destination</th>
                  <th className="px-5 py-4">Order Date</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredDeliveries.map((delivery) => (
                  <tr
                    key={delivery.order_id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4 text-sm font-bold text-blue-700">
                      #CM{delivery.order_id}
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-slate-800">
                        {delivery.patient_name}
                      </p>
                      <p className="text-xs text-slate-400">
                        Room: {delivery.room_number || "Gen Ward"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-700">
                      <p className="font-medium">{delivery.hospital_name}</p>
                      <p className="text-xs text-slate-400">
                        {delivery.address}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {new Date(delivery.order_date).toLocaleString()}
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                        <PackageCheck size={13} />
                        Delivered
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
          Showing {filteredDeliveries.length} delivered orders
        </div>
      </div>
    </div>
  );
}
