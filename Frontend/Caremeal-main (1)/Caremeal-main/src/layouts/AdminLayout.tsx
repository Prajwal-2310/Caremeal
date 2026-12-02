import type { ReactNode } from "react";
import DashboardLayout from "./DashboardLayout";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <DashboardLayout role="Admin">{children}</DashboardLayout>;
}

