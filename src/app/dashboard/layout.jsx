"use client";

import { MotionConfig } from "framer-motion";
import DashboardShell from "@/components/DashboardShell";

export default function DashboardLayout({ children }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#060312] dark:text-slate-100">
        <DashboardShell>{children}</DashboardShell>
      </div>
    </MotionConfig>
  );
}