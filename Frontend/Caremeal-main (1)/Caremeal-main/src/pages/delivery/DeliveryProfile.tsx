import { useState, useEffect } from "react";
import { UserRound, Mail, Truck, ShieldCheck, PackageCheck } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import orderService from "../../services/orderService";

export default function DeliveryProfile() {
  const { user } = useAuth();
  const [totalAssigned, setTotalAssigned] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);

  useEffect(() => {
    orderService
      .getMyDeliveries()
      .then((list) => {
        setTotalAssigned(list.length);
        setCompletedCount(
          list.filter((o) => o.order_status.toLowerCase() === "delivered")
            .length
        );
      })
      .catch(() => {
        // Keep zero defaults if unavailable
      });
  }, []);

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          My Delivery Profile
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Your authenticated delivery partner credentials and delivery summary.
        </p>
      </div>

      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <UserRound size={32} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {user?.name || "Delivery Personnel"}
            </h2>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
              <ShieldCheck size={13} />
              Active Delivery Personnel
            </span>
          </div>
        </div>

        <div className="divide-y divide-slate-100 border-b border-t border-slate-100 py-2">
          <div className="flex items-center justify-between py-3">
            <span className="flex items-center gap-2 text-sm text-slate-500">
              <Mail size={16} className="text-slate-400" />
              Email Address
            </span>
            <span className="text-sm font-semibold text-slate-800">
              {user?.email || "Not available"}
            </span>
          </div>

          <div className="flex items-center justify-between py-3">
            <span className="flex items-center gap-2 text-sm text-slate-500">
              <Truck size={16} className="text-slate-400" />
              Role Assigned
            </span>
            <span className="text-sm font-semibold text-slate-800">
              Delivery Staff
            </span>
          </div>

          <div className="flex items-center justify-between py-3">
            <span className="flex items-center gap-2 text-sm text-slate-500">
              <PackageCheck size={16} className="text-slate-400" />
              Completed / Assigned Deliveries
            </span>
            <span className="text-sm font-bold text-blue-700">
              {completedCount} / {totalAssigned}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
