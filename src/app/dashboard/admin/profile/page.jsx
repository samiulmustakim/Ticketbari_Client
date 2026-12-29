"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { ShieldCheck, ArrowUpRight, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const DEFAULT_AVATAR = "https://i.ibb.co/4pDNDk1/avatar.png";

export default function AdminProfilePage() {
  const { user, loading } = useAuth();
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-slate-500 dark:text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin text-fuchsia-500" />
        <span className="text-sm font-semibold">Loading profile...</span>
      </div>
    );
  }

  if (!user) {
    return (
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
    );
  }

  const avatarSrc = user.photoURL || user.avatar || user.image || DEFAULT_AVATAR;

  return (
    <MotionConfig reducedMotion="user">
      <motion.section
        ref={cardRef}
        onMouseMove={handleMouseMove}
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="aurora-card mx-auto my-8 max-w-xl space-y-6 p-8"
      >
        <div className="relative z-10 flex flex-col items-center gap-5 sm:flex-row">
          <motion.div whileHover={{ scale: 1.06 }} className="relative shrink-0">
            <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-fuchsia-500 via-violet-500 to-teal-400 opacity-80 blur-sm" />
            <img
              src={avatarSrc}
              alt={user.name || "Admin"}
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.src = DEFAULT_AVATAR;
              }}
              className="relative h-24 w-24 rounded-full border-2 border-white/80 object-cover shadow-lg dark:border-slate-900"
            />
          </motion.div>

          <div className="space-y-1.5 text-center sm:text-left">
            <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
              {user.name}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {user.email}
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Role: {user.role || "admin"}
            </span>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap gap-3 border-t border-slate-900/10 pt-5 dark:border-white/10">
          <Link
            href="/dashboard/admin/manage-tickets"
            className="premium-btn inline-flex items-center gap-1.5 rounded-2xl px-5 py-2.5 text-sm font-bold"
          >
            <span>Manage Tickets</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            href="/dashboard/admin/manage-users"
            className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-900/15 bg-white/80 px-5 py-2.5 text-sm font-bold text-slate-800 transition hover:border-violet-500/50 dark:border-white/15 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:border-fuchsia-400/60"
          >
            <span>Manage Users</span>
          </Link>
        </div>
      </motion.section>
    </MotionConfig>
  );
}