"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import {
  Store,
  ArrowUpRight,
  Loader2,
  ShieldAlert,
  Ticket,
  DollarSign,
} from "lucide-react";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import DashboardShell from "@/components/DashboardShell";

const DEFAULT_AVATAR = "https://i.ibb.co/4pDNDk1/avatar.png";

export default function VendorProfilePage() {
  const { user, loading } = useAuth();
  const cardRef = useRef(null);
  const [stats, setStats] = useState({
    totalTicketsAdded: 0,
    totalRevenue: 0,
  });

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  useEffect(() => {
    if (!user) return;
    api
      .get("/api/bookings/vendor/revenue")
      .then((res) => {
        setStats({
          totalTicketsAdded: Number(res?.data?.totalTicketsAdded || 0),
          totalRevenue: Number(res?.data?.totalRevenue || 0),
        });
      })
      .catch(() => {});
  }, [user]);

  const avatarSrc =
    user?.photoURL || user?.avatar || user?.image || DEFAULT_AVATAR;

  return (
    <DashboardShell requiredRole="vendor">
      <MotionConfig reducedMotion="user">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-20 text-slate-500 dark:text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin text-fuchsia-500" />
            <span className="text-sm font-semibold">
              Loading vendor profile...
            </span>
          </div>
        ) : !user ? (
          <div className="aurora-card mx-auto my-12 max-w-md space-y-4 p-8 text-center">
            <p className="relative z-10 text-sm text-slate-600 dark:text-slate-400">
              You are not signed in yet.
            </p>
            <Link
              href="/login"
              className="premium-btn relative z-10 inline-block rounded-2xl px-6 py-2.5 text-sm font-bold"
            >
              Go to Login
            </Link>
          </div>
        ) : (
          <motion.section
            ref={cardRef}
            onMouseMove={handleMouseMove}
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="aurora-card mx-auto my-6 max-w-2xl space-y-6 p-6 sm:p-8"
          >
            <div className="relative z-10 flex flex-col items-center gap-5 sm:flex-row">
              <motion.div
                whileHover={{ scale: 1.06 }}
                className="relative shrink-0"
              >
                <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-fuchsia-500 via-violet-500 to-teal-400 opacity-80 blur-sm" />
                <img
                  src={avatarSrc}
                  alt={user.name || "Vendor"}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.src = DEFAULT_AVATAR;
                  }}
                  className="relative h-24 w-24 rounded-full border-2 border-white/80 object-cover shadow-lg dark:border-slate-900"
                />
              </motion.div>

              <div className="space-y-1.5 text-center sm:text-left">
                <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                  {user.name || "Vendor"}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {user.email}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/15 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-violet-700 dark:border-fuchsia-400/35 dark:text-fuchsia-300">
                    <Store className="h-3.5 w-3.5" />
                    Role: {user.role || "vendor"}
                  </span>
                  {user.isFraud && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/35 bg-rose-500/15 px-3 py-1 text-xs font-bold text-rose-600 dark:text-rose-300">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      Flagged
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="relative z-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-2xl border border-slate-900/10 bg-white/80 p-4 dark:border-white/10 dark:bg-slate-950/70">
                <Ticket className="h-5 w-5 text-violet-600 dark:text-fuchsia-400" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Tickets Added
                  </p>
                  <p className="text-xl font-black text-slate-900 dark:text-white">
                    {stats.totalTicketsAdded}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-slate-900/10 bg-white/80 p-4 dark:border-white/10 dark:bg-slate-950/70">
                <DollarSign className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Total Revenue
                  </p>
                  <p className="text-gradient-aurora text-xl font-black">
                    ${stats.totalRevenue}
                  </p>
                </div>
              </div>
            </div>

            <div className="relative z-10 flex flex-wrap gap-3 border-t border-slate-900/10 pt-5 dark:border-white/10">
              <Link
                href="/dashboard/vendor/my-tickets"
                className="premium-btn inline-flex items-center gap-1.5 rounded-2xl px-5 py-2.5 text-sm font-bold"
              >
                <span>My Tickets</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard/vendor/add-ticket"
                className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-900/15 bg-white/80 px-5 py-2.5 text-sm font-bold text-slate-800 transition hover:border-violet-500/50 dark:border-white/15 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:border-fuchsia-400/60"
              >
                <span>Add Ticket</span>
              </Link>
              <Link
                href="/dashboard/vendor/revenue"
                className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-900/15 bg-white/80 px-5 py-2.5 text-sm font-bold text-slate-800 transition hover:border-violet-500/50 dark:border-white/15 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:border-fuchsia-400/60"
              >
                <span>Revenue</span>
              </Link>
            </div>
          </motion.section>
        )}
      </MotionConfig>
    </DashboardShell>
  );
}