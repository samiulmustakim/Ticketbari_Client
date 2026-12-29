"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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

export default function VendorDashboardPage() {
  const { user, token } = useAuth();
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

        const revData =
          revRes.status === "fulfilled" && revRes.value.ok
            ? revRes.value.data
            : {};
        const reqData =
          reqRes.status === "fulfilled" && reqRes.value.ok
            ? reqRes.value.data
            : {};

        const reqList = Array.isArray(reqData?.bookings) ? reqData.bookings : [];

        setStats({
          ticketsAdded: Number(revData?.totalTicketsAdded || 0),
          ticketsSold: Number(revData?.totalTicketsSold || 0),
          revenue: Number(revData?.totalRevenue || 0),
          requests: reqList.length,
        });

        if (revRes.status === "rejected" && reqRes.status === "rejected") {
          setError(
            `Backend (${API_BASE}) থেকে রেসপন্স পাওয়া যায়নি। সার্ভার চালু আছে কি না চেক করুন।`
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
  }, [token, reloadTick]);

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-slate-500">
        <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
        <span className="text-sm font-medium">Loading vendor dashboard...</span>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <Store className="w-6 h-6 text-teal-600" /> Vendor Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            Logged in as <strong>{user?.email || "Vendor"}</strong> (
            {user?.role || "vendor"})
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setReloadTick((n) => n + 1)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl border border-slate-300 dark:border-slate-700 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <RefreshCw className="w-4 h-4" /> Reload
          </button>
          <Link
            href="/dashboard/vendor/profile"
            className="px-4 py-2 rounded-2xl border border-slate-300 dark:border-slate-700 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            My Profile
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel rounded-3xl p-5 border border-white/10 space-y-1">
          <p className="text-xs text-slate-500 flex items-center gap-1.5">
            <Ticket className="w-4 h-4 text-teal-600" /> Tickets Added
          </p>
          <p className="text-3xl font-extrabold">{stats.ticketsAdded}</p>
        </div>
        <div className="glass-panel rounded-3xl p-5 border border-white/10 space-y-1">
          <p className="text-xs text-slate-500 flex items-center gap-1.5">
            <ClipboardList className="w-4 h-4 text-teal-600" /> Requests
          </p>
          <p className="text-3xl font-extrabold">{stats.requests}</p>
        </div>
        <div className="glass-panel rounded-3xl p-5 border border-white/10 space-y-1">
          <p className="text-xs text-slate-500 flex items-center gap-1.5">
            <Ticket className="w-4 h-4 text-teal-600" /> Tickets Sold
          </p>
          <p className="text-3xl font-extrabold">{stats.ticketsSold}</p>
        </div>
        <div className="glass-panel rounded-3xl p-5 border border-white/10 space-y-1">
          <p className="text-xs text-slate-500 flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-teal-600" /> Revenue
          </p>
          <p className="text-3xl font-extrabold">৳{stats.revenue}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href="/dashboard/vendor/add-ticket"
          className="glass-panel rounded-2xl p-4 border border-white/10 flex items-center justify-between hover:border-teal-500/40"
        >
          <span className="font-semibold text-sm flex items-center gap-2">
            <PlusCircle className="w-4 h-4 text-teal-600" /> Add Ticket
          </span>
          <ArrowRight className="w-4 h-4 text-teal-600" />
        </Link>
        <Link
          href="/dashboard/vendor/my-tickets"
          className="glass-panel rounded-2xl p-4 border border-white/10 flex items-center justify-between hover:border-teal-500/40"
        >
          <span className="font-semibold text-sm">My Tickets</span>
          <ArrowRight className="w-4 h-4 text-teal-600" />
        </Link>
        <Link
          href="/dashboard/vendor/bookings"
          className="glass-panel rounded-2xl p-4 border border-white/10 flex items-center justify-between hover:border-teal-500/40"
        >
          <span className="font-semibold text-sm">Bookings</span>
          <ArrowRight className="w-4 h-4 text-teal-600" />
        </Link>
        <Link
          href="/dashboard/vendor/revenue"
          className="glass-panel rounded-2xl p-4 border border-white/10 flex items-center justify-between hover:border-teal-500/40"
        >
          <span className="font-semibold text-sm">Revenue</span>
          <ArrowRight className="w-4 h-4 text-teal-600" />
        </Link>
      </div>
    </section>
  );
}