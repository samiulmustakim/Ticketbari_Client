"use client";

import DashboardShell from "@/components/DashboardShell";

export default function VendorDashboardLayout({ children }) {
  return <DashboardShell requiredRole="vendor">{children}</DashboardShell>;
}