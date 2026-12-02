import type { ReactNode } from "react";
import DashboardLayout from "./DashboardLayout";

export default function DeliveryLayout({ children }: { children: ReactNode }) {
  return <DashboardLayout role="Delivery">{children}</DashboardLayout>;
}

