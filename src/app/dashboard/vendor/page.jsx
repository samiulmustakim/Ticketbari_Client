"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  Store,
  PlusCircle,
  Ticket,
  ClipboardList,
  BarChart3,
  ArrowRight,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

function formatUSD(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
}

function getStoredToken(contextToken) {
  const candidates = [contextToken];
  if (typeof window !== "undefined") {
    for (const k of [
      "ticketbari_token",
      "token",
      "accessToken",
      "authToken",
      "jwt",
    ]) {
      candidates.push(window.localStorage.getItem(k));
    }
  }
  for (const raw of candidates) {
    if (!raw || typeof raw !== "string") continue;
    const cleaned = raw.replace(/^Bearer\s+/i, "").trim();
    if (
      cleaned &&
      cleaned !== "null" &&
      cleaned !== "undefined" &&
      cleaned.split(".").length === 3
    ) {
      return cleaned;
    }
  }
  return null;
}

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  } finally {
    clearTimeout(timer);
  }
}

function AuroraStatCard({ icon: Icon, label, value, highlight, index }) {
  const ref = useRef(null);
  const handleMouseMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.5,
        delay: index * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -5 }}
      className="aurora-card space-y-1.5 bg-white/95 p-5 dark:bg-slate-950/75"
    >
      <p className="relative z-10 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
        <Icon className="h-4 w-4 text-violet-700 dark:text-fuchsia-400" />
        {label}
      </p>
      <p
        className={
          highlight
            ? "text-gradient-aurora relative z-10 text-3xl font-black"
            : "relative z-10 text-3xl font-black text-slate-900 dark:text-white"
        }
      >
        {value}
      </p>
    </motion.div>
  );
}

export default function VendorRevenueOverviewPage() {
  const router = useRouter();
  const { user, token, loading: authLoading } = useAuth();
  const [stats, setStats] = useState({
    ticketsAdded: 0,
    ticketsSold: 0,
    revenue: 0,
    requests: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login?redirect=/dashboard/vendor/revenue");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (authLoading || !user) return;
    let active = true;

    async function loadVendorOverview() {
      setLoading(true);
      setError("");

      try {
        const activeToken = getStoredToken(token);
        const headers = activeToken
          ? { Authorization: `Bearer ${activeToken}` }
          : {};

        const [revRes, reqRes] = await Promise.allSettled([
          fetchJsonWithTimeout(`${API_BASE}/api/bookings/vendor/revenue`, {
            credentials: "include",
            headers,
            cache: "no-store",
          }),
          fetchJsonWithTimeout(`${API_BASE}/api/bookings/vendor/requests`, {
            credentials: "include",
            headers,
            cache: "no-store",
          }),
        ]);

        if (!active) return;

        const revFulfilled = revRes.status === "fulfilled";
        const reqFulfilled = reqRes.status === "fulfilled";

        const revData =
          revFulfilled && revRes.value.ok ? revRes.value.data : {};
        const reqData =
          reqFulfilled && reqRes.value.ok ? reqRes.value.data : {};

        const reqList = Array.isArray(reqData)
          ? reqData
          : Array.isArray(reqData?.bookings)
            ? reqData.bookings
            : Array.isArray(reqData?.data)
              ? reqData.data
              : [];

        const revPayload = revData?.data || revData || {};

        setStats({
          ticketsAdded: Number(revPayload?.totalTicketsAdded || 0),
          ticketsSold: Number(revPayload?.totalTicketsSold || 0),
          revenue: Number(revPayload?.totalRevenue || 0),
          requests: reqList.length,
        });

        const statuses = [
          revFulfilled ? revRes.value.status : null,
          reqFulfilled ? reqRes.value.status : null,
        ];

        if (statuses.some((s) => s === 401 || s === 403)) {
          setError(
            "Vendor session expired or unauthorized. Please log in again."
          );
        } else if (!revFulfilled && !reqFulfilled) {
          setError(
            `Backend (${API_BASE}) থেকে রেসপন্স পাওয়া যায়নি। সার্ভার চালু আছে কি না চেক করুন।`
          );
        } else if (
          revFulfilled &&
          reqFulfilled &&
          !revRes.value.ok &&
          !reqRes.value.ok
        ) {
          setError(
            revData?.message ||
              reqData?.message ||
              "Failed to load vendor revenue data."
          );
        }
      } catch (err) {
        if (active) {
          setError(err?.message || "Failed to load vendor overview.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadVendorOverview();
    return () => {
      active = false;
    };
  }, [authLoading, user, token, reloadTick]);

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-slate-600 dark:text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin text-fuchsia-500" />
        <span className="text-sm font-semibold">Loading revenue overview...</span>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const quickLinks = [
    {
      href: "/dashboard/vendor/add-ticket",
      label: "Add Ticket",
      icon: PlusCircle,
    },
    { href: "/dashboard/vendor/my-tickets", label: "My Tickets", icon: Ticket },
    {
      href: "/dashboard/vendor/bookings",
      label: "Bookings",
      icon: ClipboardList,
    },
    { href: "/dashboard/vendor/revenue", label: "Revenue", icon: BarChart3 },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <section className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-black tracking-tight text-slate-900 dark:text-white md:text-3xl">
              <Store className="h-7 w-7 text-violet-700 dark:text-fuchsia-400" />
              Revenue <span className="text-gradient-aurora">Overview</span>
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Logged in as{" "}
              <strong className="text-slate-900 dark:text-white">
                {user?.email || "Vendor"}
              </strong>{" "}
              ({user?.role || "vendor"})
            </p>
          </div>
          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setReloadTick((n) => n + 1)}
              className="aurora-card inline-flex items-center gap-1.5 rounded-2xl bg-white/95 px-4 py-2 text-sm font-bold text-slate-900 transition dark:bg-slate-950/75 dark:text-slate-200"
            >
              <RefreshCw className="relative z-10 h-4 w-4 text-violet-700 dark:text-fuchsia-300" />
              <span className="relative z-10">Reload</span>
            </motion.button>
            <Link
              href="/dashboard/vendor/profile"
              className="aurora-card rounded-2xl bg-white/95 px-4 py-2 text-sm font-bold text-slate-900 transition hover:border-violet-500/40 dark:bg-slate-950/75 dark:text-slate-200"
            >
              <span className="relative z-10">My Profile</span>
            </Link>
          </div>
        </motion.div>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 text-sm font-semibold text-rose-700 dark:text-rose-300"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AuroraStatCard
            icon={Ticket}
            label="Tickets Added"
            value={stats.ticketsAdded}
            index={0}
          />
          <AuroraStatCard
            icon={ClipboardList}
            label="Requests"
            value={stats.requests}
            index={1}
          />
          <AuroraStatCard
            icon={Ticket}
            label="Tickets Sold"
            value={stats.ticketsSold}
            index={2}
          />
          <AuroraStatCard
            icon={BarChart3}
            label="Revenue"
            value={formatUSD(stats.revenue)}
            highlight
            index={3}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="aurora-card group flex items-center justify-between rounded-2xl bg-white/95 p-4 transition hover:-translate-y-0.5 dark:bg-slate-950/75"
              >
                <span className="relative z-10 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  {Icon && (
                    <Icon className="h-4 w-4 text-violet-700 dark:text-fuchsia-400" />
                  )}
                  {item.label}
                </span>
                <ArrowRight className="relative z-10 h-4 w-4 text-violet-700 transition-transform group-hover:translate-x-1 dark:text-fuchsia-300" />
              </Link>
            );
          })}
        </div>
      </section>
    </MotionConfig>
  );
}