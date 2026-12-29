"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

function resolveDashboardRoute(role) {
  const normalized = String(role || "").toLowerCase().trim();
  if (normalized === "admin") return "/dashboard/admin";
  if (normalized === "vendor" || normalized === "seller") {
    return "/dashboard/vendor";
  }
  return "/dashboard/user";
}

export default function DashboardPage() {
  const router = useRouter();
  const auth = useAuth?.() || {};
  const user = auth.user;
  const loading = Boolean(auth.loading);

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/login?redirect=/dashboard");
      return;
    }

    router.replace(resolveDashboardRoute(user.role));
  }, [user, loading, router]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center gap-2.5 text-slate-400">
      <Loader2 className="h-5 w-5 animate-spin text-fuchsia-500" />
      <span className="text-sm font-semibold">Opening dashboard...</span>
    </div>
  );
}