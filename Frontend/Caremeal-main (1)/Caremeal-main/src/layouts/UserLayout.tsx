import type { ReactNode } from "react";
import DashboardLayout from "./DashboardLayout";

export default function UserLayout({ children }: { children: ReactNode }) {
  return <DashboardLayout role="User">{children}</DashboardLayout>;
}

