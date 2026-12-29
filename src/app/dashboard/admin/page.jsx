"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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
            `Backend (${API_BASE}) থেকে রেসপন্স পাওয়া যায়নি। সার্ভার চালু আছে কি না চেক করুন।`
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
      <div className="flex items-center justify-center gap-2 py-20 text-slate-500">
        <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
        <span className="text-sm font-medium">Loading admin dashboard...</span>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-teal-600" /> Admin Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            Logged in as <strong>{user?.email || "Admin"}</strong> (
            {user?.role || "admin"})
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
            href="/dashboard/admin/profile"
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel rounded-3xl p-5 border border-white/10 space-y-1">
          <p className="text-xs text-slate-500 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-teal-600" /> Total Users
          </p>
          <p className="text-3xl font-extrabold">{stats.users}</p>
        </div>
        <div className="glass-panel rounded-3xl p-5 border border-white/10 space-y-1">
          <p className="text-xs text-slate-500 flex items-center gap-1.5">
            <Ticket className="w-4 h-4 text-teal-600" /> Total Tickets
          </p>
          <p className="text-3xl font-extrabold">{stats.tickets}</p>
        </div>
        <div className="glass-panel rounded-3xl p-5 border border-white/10 space-y-1">
          <p className="text-xs text-slate-500 flex items-center gap-1.5">
            <Megaphone className="w-4 h-4 text-teal-600" /> Advertised
          </p>
          <p className="text-3xl font-extrabold">{stats.advertised}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/dashboard/admin/manage-tickets"
          className="glass-panel rounded-2xl p-4 border border-white/10 flex items-center justify-between hover:border-teal-500/40"
        >
          <span className="font-semibold text-sm">Manage Tickets</span>
          <ArrowRight className="w-4 h-4 text-teal-600" />
        </Link>
        <Link
          href="/dashboard/admin/manage-users"
          className="glass-panel rounded-2xl p-4 border border-white/10 flex items-center justify-between hover:border-teal-500/40"
        >
          <span className="font-semibold text-sm">Manage Users</span>
          <ArrowRight className="w-4 h-4 text-teal-600" />
        </Link>
        <Link
          href="/dashboard/admin/advertise-tickets"
          className="glass-panel rounded-2xl p-4 border border-white/10 flex items-center justify-between hover:border-teal-500/40"
        >
          <span className="font-semibold text-sm">Advertise Tickets</span>
          <ArrowRight className="w-4 h-4 text-teal-600" />
        </Link>
      </div>
    </section>
  );
}