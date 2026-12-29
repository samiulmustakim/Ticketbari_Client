"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  ShieldCheck,
  Users,
  Ticket,
  Megaphone,
  ArrowRight,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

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
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  } finally {
    clearTimeout(timer);
  }
}

function AuroraStatCard({ icon: Icon, label, value, index }) {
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
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -5 }}
      className="aurora-card space-y-1.5 p-5"
    >
      <p className="relative z-10 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        <Icon className="h-4 w-4 text-violet-600 dark:text-fuchsia-400" />
        {label}
      </p>
      <p className="text-gradient-aurora relative z-10 text-3xl font-black">
        {value}
      </p>
    </motion.div>
  );
}

export default function AdminDashboardPage() {
  const { user, token } = useAuth();
  const [stats, setStats] = useState({ users: 0, tickets: 0, advertised: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadOverview() {
      setLoading(true);
      setError("");

      try {
        const activeToken = getStoredToken(token);
        const headers = activeToken
          ? { Authorization: `Bearer ${activeToken}` }
          : {};

        const [ticketsRes, advRes, usersRes] = await Promise.allSettled([
          fetchJsonWithTimeout(`${API_BASE}/api/tickets?status=all&limit=100`, {
            credentials: "include",
            headers,
            cache: "no-store",
          }),
          fetchJsonWithTimeout(`${API_BASE}/api/tickets/advertised`, {
            credentials: "include",
            headers,
            cache: "no-store",
          }),
          fetchJsonWithTimeout(`${API_BASE}/api/admin/users`, {
            credentials: "include",
            headers,
            cache: "no-store",
          }),
        ]);

        if (!active) return;

        const ticketsPayload =
          ticketsRes.status === "fulfilled" ? ticketsRes.value.data : {};
        const advPayload =
          advRes.status === "fulfilled" ? advRes.value.data : {};
        const usersPayload =
          usersRes.status === "fulfilled" && usersRes.value.ok
            ? usersRes.value.data
            : [];

        const ticketList = Array.isArray(ticketsPayload?.tickets)
          ? ticketsPayload.tickets
          : [];
        const advList = Array.isArray(advPayload?.tickets)
          ? advPayload.tickets
          : [];
        const userList = Array.isArray(usersPayload)
          ? usersPayload
          : usersPayload?.users || [];

        setStats({
          users: userList.length,
          tickets: ticketList.length,
          advertised: advList.length,
        });

        const failedAll =
          ticketsRes.status === "rejected" &&
          advRes.status === "rejected" &&
          usersRes.status === "rejected";

        if (failedAll) {
          setError(
            `Backend (${API_BASE}) থেকে রেসপন্স পাওয়া যায়নি। সার্ভার চালু আছে কি না চেক করুন।`
          );
        }
      } catch (err) {
        if (active) {
          setError(err?.message || "Failed to load admin overview.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOverview();
    return () => {
      active = false;
    };
  }, [token, reloadTick]);

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-slate-500 dark:text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin text-fuchsia-500" />
        <span className="text-sm font-semibold">Loading admin dashboard...</span>
      </div>
    );
  }

  const quickLinks = [
    { href: "/dashboard/admin/manage-tickets", label: "Manage Tickets" },
    { href: "/dashboard/admin/manage-users", label: "Manage Users" },
    { href: "/dashboard/admin/advertise-tickets", label: "Advertise Tickets" },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <section className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-black tracking-tight text-slate-900 dark:text-white md:text-3xl">
              <ShieldCheck className="h-7 w-7 text-violet-600 dark:text-fuchsia-400" />
              Admin <span className="text-gradient-aurora">Dashboard</span>
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Logged in as{" "}
              <strong className="text-slate-900 dark:text-white">
                {user?.email || "Admin"}
              </strong>{" "}
              ({user?.role || "admin"})
            </p>
          </div>
          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setReloadTick((n) => n + 1)}
              className="aurora-card inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-sm font-bold text-slate-800 transition dark:text-slate-200"
            >
              <RefreshCw className="relative z-10 h-4 w-4 text-violet-600 dark:text-fuchsia-300" />
              <span className="relative z-10">Reload</span>
            </motion.button>
            <Link
              href="/dashboard/admin/profile"
              className="aurora-card rounded-2xl px-4 py-2 text-sm font-bold text-slate-800 transition hover:border-violet-500/40 dark:text-slate-200"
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
              className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 text-sm font-semibold text-rose-600 dark:text-rose-300"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <AuroraStatCard
            icon={Users}
            label="Total Users"
            value={stats.users}
            index={0}
          />
          <AuroraStatCard
            icon={Ticket}
            label="Total Tickets"
            value={stats.tickets}
            index={1}
          />
          <AuroraStatCard
            icon={Megaphone}
            label="Advertised"
            value={stats.advertised}
            index={2}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {quickLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="aurora-card group flex items-center justify-between rounded-2xl p-4 transition hover:-translate-y-0.5"
            >
              <span className="relative z-10 text-sm font-bold text-slate-900 dark:text-white">
                {item.label}
              </span>
              <ArrowRight className="relative z-10 h-4 w-4 text-violet-600 transition-transform group-hover:translate-x-1 dark:text-fuchsia-300" />
            </Link>
          ))}
        </div>
      </section>
    </MotionConfig>
  );
}