import { useState, useEffect, useCallback } from "react";
import { ChefHat, MapPin, Mail, Phone, RefreshCw } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import kitchenService from "../../services/kitchenService";
import type { KitchenRecord } from "../../types/kitchen.types";
import StatusChip from "../../components/common/StatusChip";
import Loader from "../../components/common/Loader";
import ErrorBanner from "../../components/common/ErrorBanner";
import { extractApiErrorMessage } from "../../utils/validation";

function KitchenProfile() {
  const { user } = useAuth();
  const [kitchens, setKitchens] = useState<KitchenRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const loadKitchens = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    kitchenService
      .getAllKitchens()
      .then((data) => {
        if (!active) return;
        setKitchens(data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(extractApiErrorMessage(err, "Failed to load kitchen profile."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Kitchen Profile
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Your authenticated kitchen account and partner kitchen details.
          </p>
        </div>
        <button
          onClick={loadKitchens}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {/* Authenticated Account Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <ChefHat size={32} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {user?.name || "Partner Kitchen"}
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-500">
              <Mail size={14} />
              {user?.email || "Not available"}
            </p>
          </div>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadKitchens} />}

      {/* Registered Partner Kitchens */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-base font-bold text-slate-900">
          Registered Partner Kitchens
        </h3>

        {loading ? (
          <Loader message="Loading kitchen records..." />
        ) : kitchens.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No kitchen profiles found in the system yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {kitchens.map((k) => (
              <div
                key={k.kitchen_id}
                className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-slate-900">
                      {k.kitchen_name}
                    </h4>
                    <p className="text-xs text-slate-400">
                      Kitchen ID: #{k.kitchen_id}
                    </p>
                  </div>
                  <StatusChip status={k.status} />
                </div>

                <p className="flex items-center gap-2 text-xs text-slate-600">
                  <MapPin size={14} className="shrink-0 text-blue-600" />
                  {k.address}
                </p>

                <p className="flex items-center gap-2 text-xs text-slate-600">
                  <Phone size={14} className="shrink-0 text-blue-600" />
                  {k.contact_number || "Contact number not provided"}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default KitchenProfile;
