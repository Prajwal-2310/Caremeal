import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Grid,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  MenuItem,
  TextField,
  Stepper,
  Step,
  StepLabel,
} from "@mui/material";
import {
  ReceiptLong as OrdersIcon,
  Refresh as RefreshIcon,
} from "@mui/icons-material";
import orderService from "../../services/orderService";
import patientService from "../../services/patientService";
import hospitalService from "../../services/hospitalService";
import mealService from "../../services/mealService";
import type {
  BackendOrderRecord,
  OrderItemDetail,
} from "../../types/order.types";
import type { Hospital, Patient } from "../../types/patient.types";
import OrderCard from "../../components/user/OrderCard";
import PageHeader from "../../components/common/PageHeader";
import Loader from "../../components/common/Loader";
import ErrorBanner from "../../components/common/ErrorBanner";
import EmptyState from "../../components/common/EmptyState";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import StatusChip from "../../components/common/StatusChip";
import { useCart } from "../../hooks/useCart";
import { useToast } from "../../hooks/useToast";
import { getMealCategoryImage } from "../../utils/constants";
import { extractApiErrorMessage } from "../../utils/validation";

const STATUS_TIMELINE = [
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "preparing", label: "Preparing" },
  { key: "out_for_delivery", label: "Out for Delivery" },
  { key: "delivered", label: "Delivered" },
];

export const MyOrders: React.FC = () => {
  const [orders, setOrders] = useState<BackendOrderRecord[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Order details modal
  const [detailOrder, setDetailOrder] = useState<BackendOrderRecord | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItemDetail[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);

  // Cancel modal
  const [cancelOrderId, setCancelOrderId] = useState<number | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { showSuccess, showError, showInfo } = useToast();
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
          setError(extractApiErrorMessage(err, "Failed to load your orders."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  const patientMap = new Map<number, Patient>();
  patients.forEach((p) => patientMap.set(p.patient_id, p));

  const hospitalMap = new Map<number, Hospital>();
  hospitals.forEach((h) => hospitalMap.set(h.hospital_id, h));

  const handleViewDetails = async (order: BackendOrderRecord) => {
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

  const handleReorder = async (orderId: number) => {
    try {
      const [items, allMeals] = await Promise.all([
        orderService.getOrderItems(orderId),
        mealService.getAllMeals(),
      ]);

      if (items.length === 0) {
        showInfo("No meal items found in this order to reorder.");
        return;
      }

      const mealMap = new Map(allMeals.map((m) => [m.meal_id, m]));
      let addedCount = 0;

      items.forEach((item) => {
        const meal = mealMap.get(item.meal_id);
        if (meal && meal.availability === 1) {
          for (let i = 0; i < item.quantity; i++) {
            addToCart({
              id: meal.meal_id,
              name: meal.meal_name,
              description: meal.description || "",
              category: meal.category,
              price: Number(meal.price),
              kitchen_id: meal.kitchen_id,
              image: getMealCategoryImage(meal.category),
            });
          }
          addedCount++;
        }
      });

      if (addedCount > 0) {
        showSuccess("Available meals added to your cart!");
        navigate("/user/cart");
      } else {
        showError("Meals from this order are currently unavailable.");
      }
    } catch (err: unknown) {
      showError(extractApiErrorMessage(err, "Could not reorder this order."));
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelOrderId) return;
    setCancelling(true);
    try {
      await orderService.cancelOrder(cancelOrderId);
      showSuccess(`Order #CM${cancelOrderId} has been cancelled.`);
      setCancelOrderId(null);
      await fetchData();
    } catch (err: unknown) {
      showError(extractApiErrorMessage(err, "This order cannot be cancelled."));
    } finally {
      setCancelling(false);
    }
  };

  const filteredOrders = orders
    .filter((o) =>
      statusFilter === "all"
        ? true
        : (o.order_status || "").toLowerCase() === statusFilter
    )
    .sort(
      (a, b) =>
        new Date(b.order_date).getTime() - new Date(a.order_date).getTime()
    );

  const activeStep = detailOrder
    ? STATUS_TIMELINE.findIndex(
        (s) => s.key === (detailOrder.order_status || "").toLowerCase()
      )
    : -1;

  return (
    <Box>
      <PageHeader
        title="My Order History"
        subtitle="Track meal preparation, dispatch progress, and hospital room delivery"
        actions={
          <>
            <TextField
              select
              size="small"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{ minWidth: 165, backgroundColor: "#FFFFFF" }}
              aria-label="Filter orders by status"
            >
              <MenuItem value="all">All Statuses</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="confirmed">Confirmed</MenuItem>
              <MenuItem value="preparing">Preparing</MenuItem>
              <MenuItem value="out_for_delivery">Out for Delivery</MenuItem>
              <MenuItem value="delivered">Delivered</MenuItem>
              <MenuItem value="cancelled">Cancelled</MenuItem>
            </TextField>

            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={fetchData}
              disabled={loading}
            >
              Refresh
            </Button>
          </>
        }
      />

      {error && (
        <Box mb={3}>
          <ErrorBanner message={error} onRetry={fetchData} />
        </Box>
      )}

      {loading ? (
        <Loader message="Loading your orders..." />
      ) : filteredOrders.length === 0 ? (
        <EmptyState
          icon={<OrdersIcon sx={{ fontSize: 34 }} />}
          title={
            orders.length === 0 ? "No Orders Placed Yet" : "No Matching Orders"
          }
          description={
            orders.length === 0
              ? "You haven't placed any patient meal orders yet. Browse the menu to order nutritious hospital meals."
              : "No orders match the selected status filter."
          }
          actionLabel={orders.length === 0 ? "Browse Food Menu" : "Show All Orders"}
          onAction={() => {
            if (orders.length === 0) {
              navigate("/user/food-menu");
            } else {
              setStatusFilter("all");
            }
          }}
        />
      ) : (
        <Grid container spacing={3}>
          {filteredOrders.map((order) => (
            <Grid size={{ xs: 12, md: 6 }} key={order.order_id}>
              <OrderCard
                order={order}
                patient={patientMap.get(order.patient_id)}
                hospital={hospitalMap.get(order.hospital_id)}
                onViewDetails={handleViewDetails}
                onReorder={handleReorder}
                onCancel={(id) => setCancelOrderId(id)}
              />
            </Grid>
          ))}
        </Grid>
      )}

      {/* Order Details Dialog */}
      <Dialog
        open={Boolean(detailOrder)}
        onClose={() => setDetailOrder(null)}
        maxWidth="sm"
        fullWidth
      >
        {detailOrder && (
          <>
            <DialogTitle sx={{ fontWeight: 800 }}>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                gap={2}
              >
                <span>Order #CM{detailOrder.order_id}</span>
                <StatusChip status={detailOrder.order_status} />
              </Box>
            </DialogTitle>
            <DialogContent dividers>
              {detailOrder.order_status.toLowerCase() !== "cancelled" && (
                <Box mb={3}>
                  <Stepper
                    activeStep={activeStep >= 0 ? activeStep : 0}
                    alternativeLabel
                  >
                    {STATUS_TIMELINE.map((step) => (
                      <Step key={step.key}>
                        <StepLabel>{step.label}</StepLabel>
                      </Step>
                    ))}
                  </Stepper>
                </Box>
              )}

              <Box
                sx={{
                  p: 2,
                  borderRadius: 2.5,
                  backgroundColor: "#F8FAFC",
                  border: "1px solid #E2E8F0",
                  mb: 2.5,
                }}
              >
                <Typography variant="body2" mb={0.5}>
                  <strong>Patient:</strong>{" "}
                  {patientMap.get(detailOrder.patient_id)?.patient_name ||
                    `Patient #${detailOrder.patient_id}`}
                </Typography>
                <Typography variant="body2" mb={0.5}>
                  <strong>Hospital:</strong>{" "}
                  {hospitalMap.get(detailOrder.hospital_id)?.hospital_name ||
                    `Hospital #${detailOrder.hospital_id}`}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  <strong>Ordered On:</strong>{" "}
                  {new Date(detailOrder.order_date).toLocaleString()}
                </Typography>
              </Box>

              <Typography
                variant="caption"
                fontWeight={700}
                color="text.secondary"
                display="block"
                mb={1}
              >
                MEAL ITEMS
              </Typography>

              {loadingItems ? (
                <Typography variant="body2" color="text.secondary">
                  Loading order items...
                </Typography>
              ) : orderItems.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No itemized meal breakdown available.
                </Typography>
              ) : (
                <Box
                  sx={{
                    border: "1px solid #E2E8F0",
                    borderRadius: 2,
                    overflow: "hidden",
                  }}
                >
                  {orderItems.map((item, idx) => (
                    <Box
                      key={item.order_item_id || idx}
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        px: 2,
                        py: 1.5,
                        borderBottom:
                          idx < orderItems.length - 1
                            ? "1px solid #F1F5F9"
                            : "none",
                      }}
                    >
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          {item.meal_name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Qty: {item.quantity} × ₹{Number(item.price).toFixed(0)}
                        </Typography>
                      </Box>
                      <Typography variant="body2" fontWeight={700}>
                        ₹{(Number(item.price) * item.quantity).toFixed(0)}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              )}

              <Divider sx={{ my: 2 }} />
              <Box display="flex" justifyContent="space-between">
                <Typography variant="subtitle1" fontWeight={700}>
                  Total Amount
                </Typography>
                <Typography
                  variant="subtitle1"
                  fontWeight={800}
                  color="primary.main"
                >
                  ₹{Number(detailOrder.total_amount).toFixed(0)}
                </Typography>
              </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
              <Button onClick={() => setDetailOrder(null)}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Cancel Order Confirmation */}
      <ConfirmDialog
        open={cancelOrderId !== null}
        title={`Cancel Order #CM${cancelOrderId || ""}?`}
        message="Are you sure you want to cancel this order? This action will release your scheduled meal slot."
        confirmLabel="Confirm Cancellation"
        cancelLabel="Keep Order"
        confirmColor="error"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onClose={() => setCancelOrderId(null)}
      />
    </Box>
  );
};

export default MyOrders;
