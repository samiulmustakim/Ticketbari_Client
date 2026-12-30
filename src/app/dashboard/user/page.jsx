"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Ticket,
  Receipt,
  ArrowRight,
  Loader2,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

function getStoredToken(contextToken) {
  if (typeof window === "undefined") return contextToken || "";
  return (
    contextToken ||
    localStorage.getItem("ticketbari_token") ||
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    ""
  );
}

export default function UserDashboardPage() {
  const router = useRouter();
  const { user, token, loading: authLoading } = useAuth();

  const [counts, setCounts] = useState({ bookings: 0, transactions: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login?redirect=/dashboard/user");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    let active = true;

    async function loadStats() {
      setLoading(true);
      try {
        const activeToken = getStoredToken(token);
        const headers = activeToken
          ? { Authorization: `Bearer ${activeToken}` }
          : {};

        const [bookingsRes, txRes] = await Promise.allSettled([
          fetch(`${API_BASE}/api/bookings/my`, {
            headers,
            credentials: "include",
            cache: "no-store",
          }),
          fetch(`${API_BASE}/api/transactions/my`, {
            headers,
            credentials: "include",
            cache: "no-store",
          }),
        ]);

        if (!active) return;

        const bookingsData =
          bookingsRes.status === "fulfilled" && bookingsRes.value.ok
            ? await bookingsRes.value.json().catch(() => ({}))
            : {};
        const txData =
          txRes.status === "fulfilled" && txRes.value.ok
            ? await txRes.value.json().catch(() => ({}))
            : {};

        const bookingsList = Array.isArray(bookingsData)
          ? bookingsData
          : bookingsData?.bookings || bookingsData?.data || [];
        const txList = Array.isArray(txData)
          ? txData
          : txData?.transactions || txData?.data || [];

        setCounts({
          bookings: bookingsList.length,
          transactions: txList.length,
        });
      } finally {
        if (active) setLoading(false);
      }
    }

    loadStats();
    return () => {
      active = false;
    };
  }, [user, token]);

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-slate-500 dark:text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin text-fuchsia-500" />
        <span className="text-sm font-semibold">
          Loading user dashboard...
        </span>
      </div>
    );
  }

  const cards = [
    {
      href: "/dashboard/user/profile",
      title: "User Profile",
      desc: "View your profile picture, name, email, and role.",
      icon: User,
      badge: user?.role || "user",
    },
    {
      href: "/dashboard/user/bookings",
      title: "My Booked Tickets",
      desc: "Track pending, accepted, rejected, and paid tickets + Stripe checkout.",
      icon: Ticket,
      badge: `${counts.bookings} bookings`,
    },
    {
      href: "/dashboard/user/transactions",
      title: "Transaction History",
      desc: "Check Stripe transaction IDs, amounts, and payment dates.",
      icon: Receipt,
      badge: `${counts.transactions} payments`,
    },
  ];

  return (
    <section className="space-y-6">
      <div className="aurora-card space-y-2 p-6">
        <p className="relative z-10 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.2em] text-violet-600 dark:text-fuchsia-300">
          <Sparkles className="h-3.5 w-3.5 text-amber-500 dark:text-amber-300" />
          Passenger Portal
        </p>
        <h1 className="relative z-10 text-2xl font-black tracking-tight text-slate-900 dark:text-white md:text-3xl">
          Welcome back,{" "}
          <span className="text-gradient-aurora">
            {user?.name || user?.email?.split("@")[0] || "Traveler"}
          </span>
        </h1>
        <p className="relative z-10 text-sm text-slate-600 dark:text-slate-400">
          Manage your bookings, Stripe payments, and account details from one
          place.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {cards.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="aurora-card group flex flex-col justify-between space-y-4 p-5 transition hover:-translate-y-1"
            >
              <div className="relative z-10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-600 dark:bg-fuchsia-500/15 dark:text-fuchsia-300">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full border border-slate-900/10 bg-white/80 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                    {item.badge}
                  </span>
                </div>
                <h2 className="text-lg font-black text-slate-900 dark:text-white">
                  {item.title}
                </h2>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.desc}
                </p>
              </div>

              <div className="relative z-10 flex items-center gap-1.5 text-xs font-extrabold text-violet-600 dark:text-fuchsia-300">
                Open section
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}