import React from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Typography,
} from "@mui/material";
import {
  LocalHospital as HospitalIcon,
  Person as PatientIcon,
  Receipt as AmountIcon,
  Visibility as ViewIcon,
  Cancel as CancelIcon,
  Replay as ReorderIcon,
} from "@mui/icons-material";
import StatusChip from "../common/StatusChip";
import type { BackendOrderRecord } from "../../types/order.types";
import type { Hospital, Patient } from "../../types/patient.types";

const ORDER_STEPS = [
  "pending",
  "confirmed",
  "preparing",
  "out_for_delivery",
  "delivered",
];

interface OrderCardProps {
  order: BackendOrderRecord;
  patient?: Patient;
  hospital?: Hospital;
  onViewDetails: (order: BackendOrderRecord) => void;
  onCancel?: (orderId: number) => void;
  onReorder?: (orderId: number) => void;
}

export const OrderCard: React.FC<OrderCardProps> = ({
  order,
  patient,
  hospital,
  onViewDetails,
  onCancel,
  onReorder,
}) => {
  const statusLower = (order.order_status || "").toLowerCase();
  const canCancel = ["pending", "confirmed", "preparing"].includes(statusLower);
  const currentStepIndex = ORDER_STEPS.indexOf(statusLower);
  const isCancelled = statusLower === "cancelled";

  return (
    <Card
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        transition: "transform 0.2s, box-shadow 0.2s",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: "0 10px 24px rgba(25, 118, 210, 0.1)",
        },
      }}
    >
      <CardContent sx={{ p: 3, flexGrow: 1, display: "flex", flexDirection: "column" }}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="flex-start"
          mb={2}
        >
          <Box>
            <Typography variant="h6" fontWeight={800} color="primary.main">
              Order #CM{order.order_id}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {new Date(order.order_date).toLocaleString()}
            </Typography>
          </Box>
          <StatusChip status={order.order_status} />
        </Box>

        {/* Mini Progress Bar */}
        {!isCancelled && currentStepIndex >= 0 && (
          <Box mb={2.5}>
            <Box display="flex" gap={0.75} mb={0.75}>
              {ORDER_STEPS.map((step, idx) => (
                <Box
                  key={step}
                  sx={{
                    flex: 1,
                    height: 5,
                    borderRadius: 99,
                    backgroundColor:
                      idx <= currentStepIndex ? "#1976D2" : "#E2E8F0",
                    transition: "background-color 0.2s",
                  }}
                />
              ))}
            </Box>
            <Typography variant="caption" color="text.secondary" fontWeight={500}>
              Stage: <strong style={{ textTransform: "capitalize" }}>{statusLower.replace(/_/g, " ")}</strong>
            </Typography>
          </Box>
        )}

        <Divider sx={{ mb: 2 }} />

        <Box display="flex" flexDirection="column" gap={1.2} flexGrow={1}>
          <Box display="flex" alignItems="center" gap={1.5}>
            <PatientIcon fontSize="small" sx={{ color: "#1976D2" }} />
            <Typography variant="body2" color="text.primary">
              <strong>Patient:</strong>{" "}
              {patient?.patient_name || `Patient #${order.patient_id}`}
              {patient?.room_number ? ` (Room ${patient.room_number})` : ""}
            </Typography>
          </Box>

          <Box display="flex" alignItems="center" gap={1.5}>
            <HospitalIcon fontSize="small" sx={{ color: "#0288D1" }} />
            <Typography variant="body2" color="text.primary">
              <strong>Hospital:</strong>{" "}
              {hospital?.hospital_name || `Hospital #${order.hospital_id}`}
            </Typography>
          </Box>

          <Box display="flex" alignItems="center" gap={1.5}>
            <AmountIcon fontSize="small" sx={{ color: "#64748B" }} />
            <Typography variant="body2" color="text.primary">
              <strong>Total Amount:</strong>{" "}
              <span style={{ color: "#1565C0", fontWeight: 700 }}>
                ₹{Number(order.total_amount).toFixed(0)}
              </span>
            </Typography>
          </Box>
        </Box>

        <Box
          display="flex"
          justifyContent="flex-end"
          flexWrap="wrap"
          gap={1}
          mt={2.5}
          pt={2}
          borderTop="1px solid #F1F5F9"
        >
          <Button
            size="small"
            variant="outlined"
            startIcon={<ViewIcon fontSize="small" />}
            onClick={() => onViewDetails(order)}
          >
            Details
          </Button>

          {onReorder && (
            <Button
              size="small"
              variant="outlined"
              color="primary"
              startIcon={<ReorderIcon fontSize="small" />}
              onClick={() => onReorder(order.order_id)}
            >
              Reorder
            </Button>
          )}

          {canCancel && onCancel && (
            <Button
              size="small"
              color="error"
              variant="outlined"
              startIcon={<CancelIcon fontSize="small" />}
              onClick={() => onCancel(order.order_id)}
            >
              Cancel
            </Button>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default OrderCard;

