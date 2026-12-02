import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ShoppingCart,
  Utensils,
  CheckCircle,
  AlertCircle,
  User,
  Calendar,
} from "lucide-react";
import { useCart } from "../../hooks/useCart";
import { useToast } from "../../hooks/useToast";
import CartItem from "../../components/user/CartItem";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import patientService from "../../services/patientService";
import dietService from "../../services/dietService";
import orderService from "../../services/orderService";
import type { MealScheduleItem, Patient } from "../../types/patient.types";
import { extractApiErrorMessage } from "../../utils/validation";

function Cart() {
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();

  const {
    cart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
    totalItems,
    totalPrice,
  } = useCart();

  const [patients, setPatients] = useState<Patient[]>([]);
  const [schedules, setSchedules] = useState<MealScheduleItem[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("");
  const [selectedScheduleId, setSelectedScheduleId] = useState<string>("");

  const [loadingData, setLoadingData] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderSuccess, setOrderSuccess] = useState<number | null>(null);
  const [removeTarget, setRemoveTarget] = useState<{
    id: number;
    name: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([patientService.getMyPatients(), dietService.getMealSchedules()])
      .then(([pList, allSchedules]) => {
        if (!active) return;
        setPatients(pList);
        const firstPatientId =
          pList.length > 0 ? String(pList[0].patient_id) : "";
        setSelectedPatientId(firstPatientId);

        const availableSlots = allSchedules.filter(
          (s) => s.schedule_status === "scheduled" && !s.order_id
        );
        setSchedules(availableSlots);

        const firstSlot = availableSlots.find(
          (s) => String(s.patient_id) === firstPatientId
        );
        if (firstSlot) {
          setSelectedScheduleId(String(firstSlot.schedule_id));
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            extractApiErrorMessage(err, "Unable to load patient checkout data.")
          );
        }
      })
      .finally(() => {
        if (active) setLoadingData(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const availablePatientSchedules = schedules.filter(
    (s) => String(s.patient_id) === selectedPatientId
  );

  const kitchenIds = new Set(cart.map((i) => i.kitchen_id).filter(Boolean));
  const hasMixedKitchens = kitchenIds.size > 1;

  const handleCheckout = async () => {
    setError(null);

    if (cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    if (!selectedPatientId) {
      setError("Please select or register an admitted patient first.");
      return;
    }

    if (!selectedScheduleId) {
      setError(
        "Please select an available scheduled meal slot (Breakfast, Lunch, or Dinner)."
      );
      return;
    }

    if (hasMixedKitchens) {
      setError(
        "Orders must contain meals from a single partner kitchen. Please keep items from one kitchen only."
      );
      return;
    }

    setPlacingOrder(true);
    try {
      const res = await orderService.createOrder({
        patient_id: Number(selectedPatientId),
        schedule_id: Number(selectedScheduleId),
        items: cart.map((item) => ({
          meal_id: item.id,
          quantity: item.quantity,
        })),
      });

      setOrderSuccess(res.orderId);
      clearCart();
      showSuccess(`Order #CM${res.orderId} placed successfully!`);
    } catch (err: unknown) {
      const msg = extractApiErrorMessage(err, "Order placement failed.");
      setError(msg);
      showError(msg);
    } finally {
      setPlacingOrder(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="mx-auto my-12 max-w-lg rounded-3xl border border-blue-200 bg-white p-8 text-center shadow-sm">
        <CheckCircle size={56} className="mx-auto mb-3 text-blue-600" />
        <h2 className="text-2xl font-extrabold text-slate-900">
          Order Placed Successfully!
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Your meal order{" "}
          <strong className="text-blue-700">#CM{orderSuccess}</strong> has been
          transmitted to the partner kitchen for preparation.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => navigate("/user/orders")}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
          >
            Track My Orders
          </button>
          <button
            onClick={() => navigate("/user/food-menu")}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Browse Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <button
          onClick={() => navigate("/user/food-menu")}
          className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Continue Browsing Meals
        </button>

        <h1 className="text-2xl font-extrabold text-slate-900">
          My Clinical Meal Cart
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Review selected meals and confirm patient delivery slot details.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
          <AlertCircle size={20} className="shrink-0" />
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}

      {hasMixedKitchens && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-800">
          <AlertCircle size={20} className="shrink-0" />
          <span className="text-sm font-medium">
            Your cart contains items from multiple kitchens. Each order can only
            be fulfilled by one partner kitchen.
          </span>
        </div>
      )}

      {cart.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-blue-200 bg-white py-16 text-center">
          <ShoppingCart size={52} className="mx-auto text-blue-300" />
          <h2 className="mt-4 text-xl font-bold text-slate-800">
            Your meal cart is empty
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            Explore hospital-approved diet meals from our partner kitchens.
          </p>
          <button
            onClick={() => navigate("/user/food-menu")}
            className="mt-6 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
          >
            Browse Food Menu
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Cart Items */}
          <div className="space-y-4 lg:col-span-2">
            {cart.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                onIncrease={increaseQuantity}
                onDecrease={decreaseQuantity}
                onRemove={(id, name) => setRemoveTarget({ id, name })}
              />
            ))}
          </div>

          {/* Patient Checkout & Order Summary */}
          <div className="space-y-4">
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="flex items-center gap-2 border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
                <User size={18} className="text-blue-600" />
                Patient & Meal Schedule
              </h2>

              {loadingData ? (
                <p className="text-xs text-slate-400">
                  Loading patient records...
                </p>
              ) : patients.length === 0 ? (
                <div className="rounded-xl bg-amber-50 p-3.5 text-xs text-amber-800">
                  No patients registered under your account.{" "}
                  <Link
                    to="/user/profile"
                    className="font-bold underline text-blue-700"
                  >
                    Register a patient
                  </Link>{" "}
                  before placing an order.
                </div>
              ) : (
                <>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                      Select Admitted Patient *
                    </label>
                    <select
                      value={selectedPatientId}
                      onChange={(e) => {
                        const nextPid = e.target.value;
                        setSelectedPatientId(nextPid);
                        const firstMatch = schedules.find(
                          (s) => String(s.patient_id) === nextPid
                        );
                        setSelectedScheduleId(
                          firstMatch ? String(firstMatch.schedule_id) : ""
                        );
                      }}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-600"
                    >
                      {patients.map((p) => (
                        <option key={p.patient_id} value={p.patient_id}>
                          {p.patient_name} (Room: {p.room_number || "Gen Ward"})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-600">
                      <Calendar size={13} />
                      Select Scheduled Meal Slot *
                    </label>
                    {availablePatientSchedules.length === 0 ? (
                      <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
                        No open scheduled meal slots found for this patient.
                        Please check{" "}
                        <Link
                          to="/user/meal-schedules"
                          className="font-bold underline text-blue-700"
                        >
                          Meal Schedules
                        </Link>
                        .
                      </div>
                    ) : (
                      <select
                        value={selectedScheduleId}
                        onChange={(e) => setSelectedScheduleId(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm capitalize text-slate-700 outline-none focus:border-blue-600"
                      >
                        <option value="" disabled>
                          Select scheduled slot
                        </option>
                        {availablePatientSchedules.map((s) => (
                          <option key={s.schedule_id} value={s.schedule_id}>
                            {s.meal_type} —{" "}
                            {new Date(s.scheduled_date).toLocaleDateString()} @{" "}
                            {s.scheduled_time}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Order Summary */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
                Order Summary
              </h2>

              <div className="mt-3 space-y-2.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Total Items</span>
                  <span className="font-semibold">{totalItems} items</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Meal Subtotal</span>
                  <span className="font-semibold">
                    ₹{totalPrice.toFixed(0)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Hospital Delivery</span>
                  <span className="font-semibold text-blue-700">Included</span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-extrabold text-slate-900">
                  <span>Total Payable</span>
                  <span className="text-blue-700">
                    ₹{totalPrice.toFixed(0)}
                  </span>
                </div>
              </div>

              <button
                disabled={placingOrder || cart.length === 0 || hasMixedKitchens}
                onClick={handleCheckout}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:from-blue-700 hover:to-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Utensils size={17} />
                {placingOrder ? "Placing Order..." : "Confirm & Place Order"}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(removeTarget)}
        title="Remove Meal from Cart?"
        message={`Are you sure you want to remove "${removeTarget?.name || ""}" from your cart?`}
        confirmLabel="Remove"
        confirmColor="error"
        onConfirm={() => {
          if (removeTarget) {
            removeFromCart(removeTarget.id);
            showSuccess(`${removeTarget.name} removed from cart.`);
          }
          setRemoveTarget(null);
        }}
        onClose={() => setRemoveTarget(null)}
      />
    </div>
  );
}

export default Cart;
