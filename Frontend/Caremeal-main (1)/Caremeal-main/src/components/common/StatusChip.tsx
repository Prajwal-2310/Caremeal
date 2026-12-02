import React from "react";
import { Chip } from "@mui/material";

interface StatusChipProps {
  status: string;
}

const STATUS_STYLE_MAP: Record<
  string,
  { label: string; color: string; bg: string; border: string }
> = {
  pending: {
    label: "Pending",
    color: "#B45309",
    bg: "#FEF3C7",
    border: "#FDE68A",
  },
  confirmed: {
    label: "Confirmed",
    color: "#1565C0",
    bg: "#E3F2FD",
    border: "#90CAF9",
  },
  preparing: {
    label: "Preparing",
    color: "#C2410C",
    bg: "#FFEDD5",
    border: "#FDBA74",
  },
  out_for_delivery: {
    label: "Out for Delivery",
    color: "#0369A1",
    bg: "#E0F2FE",
    border: "#7DD3FC",
  },
  delivered: {
    label: "Delivered",
    color: "#15803D",
    bg: "#DCFCE7",
    border: "#86EFAC",
  },
  cancelled: {
    label: "Cancelled",
    color: "#B91C1C",
    bg: "#FEE2E2",
    border: "#FCA5A5",
  },
  approved: {
    label: "Approved",
    color: "#15803D",
    bg: "#DCFCE7",
    border: "#86EFAC",
  },
  rejected: {
    label: "Rejected",
    color: "#B91C1C",
    bg: "#FEE2E2",
    border: "#FCA5A5",
  },
  active: {
    label: "Active",
    color: "#15803D",
    bg: "#DCFCE7",
    border: "#86EFAC",
  },
  inactive: {
    label: "Inactive",
    color: "#B91C1C",
    bg: "#FEE2E2",
    border: "#FCA5A5",
  },
  scheduled: {
    label: "Scheduled",
    color: "#1565C0",
    bg: "#E3F2FD",
    border: "#90CAF9",
  },
  ordered: {
    label: "Ordered",
    color: "#0369A1",
    bg: "#E0F2FE",
    border: "#7DD3FC",
  },
};

export const StatusChip: React.FC<StatusChipProps> = ({ status }) => {
  const key = (status || "pending").toLowerCase();
  const config = STATUS_STYLE_MAP[key] || {
    label: status.replace(/_/g, " "),
    color: "#475569",
    bg: "#F1F5F9",
    border: "#CBD5E1",
  };

  return (
    <Chip
      label={config.label}
      size="small"
      sx={{
        fontWeight: 600,
        fontSize: "0.75rem",
        textTransform: "capitalize",
        backgroundColor: config.bg,
        color: config.color,
        border: `1px solid ${config.border}`,
      }}
    />
  );
};

export default StatusChip;

