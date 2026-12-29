"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, MotionConfig } from "framer-motion";
import { Loader2, Mail, Shield, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");
const DEFAULT_AVATAR = "https://i.ibb.co/4pDNDk1/avatar.png";

export default function UserProfilePage() {
  const router = useRouter();
  const { user, token, loading: authLoading } = useAuth();
  const cardRef = useRef(null);

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  useEffect(() => {
    const safetyTimer = setTimeout(() => {
      setLoading(false);
    }, 3500);

    if (authLoading) {
      return () => clearTimeout(safetyTimer);
    }

    if (!user) {
      clearTimeout(safetyTimer);
      setLoading(false);
      router.replace("/login");
      return;
    }

    setProfile(user);

    let active = true;
    const controller = new AbortController();

    async function loadProfile() {
      try {
        const activeToken =
          token ||
          (typeof window !== "undefined"
            ? localStorage.getItem("ticketbari_token") ||
              localStorage.getItem("token")
            : null);

        const res = await fetch(`${API_BASE}/api/auth/me`, {
          credentials: "include",
          signal: controller.signal,
          headers: activeToken
            ? { Authorization: `Bearer ${activeToken}` }
            : {},
          cache: "no-store",
        });

        if (res.ok) {
          const data = await res.json().catch(() => ({}));
          const serverUser = data?.user || data?.data || data;
          if (active && serverUser && typeof serverUser === "object") {
            setProfile((prev) => ({ ...prev, ...serverUser }));
          }
        }
      } catch {
        // Keep AuthContext user fallback
      } finally {
        clearTimeout(safetyTimer);
        if (active) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      active = false;
      controller.abort();
      clearTimeout(safetyTimer);
    };
  }, [authLoading, user, token, router]);

  if (loading && !user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-2 text-slate-500 dark:text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin text-fuchsia-500" />
        <span className="text-sm font-semibold">Loading profile...</span>
      </div>
    );
  }

  const current = profile || user;

  if (!current) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500 dark:text-slate-400">
        Redirecting to login...
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <section className="mx-auto max-w-3xl px-4 py-10">
        <motion.div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          initial={{ opacity: 0, y: 26, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="aurora-card space-y-6 p-6 sm:p-8"
        >
          <div className="relative z-10 flex items-center gap-4">
            <motion.div whileHover={{ scale: 1.06 }} className="relative shrink-0">
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-fuchsia-500 via-violet-500 to-teal-400 opacity-75 blur-sm" />
              <img
                src={current?.photoURL || current?.avatar || DEFAULT_AVATAR}
                alt={current?.name || "Samiul"}
                referrerPolicy="no-referrer"
                className="relative h-20 w-20 rounded-2xl border border-white/80 object-cover shadow-md dark:border-slate-900"
              />
            </motion.div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                {current?.name || "Samiul"}
              </h1>
              <p className="mt-1 inline-flex rounded-full border border-violet-500/25 bg-violet-500/10 px-2.5 py-0.5 text-xs font-extrabold uppercase text-violet-700 dark:border-fuchsia-400/30 dark:bg-fuchsia-500/10 dark:text-fuchsia-300">
                {current?.role || "user"}
              </p>
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-2xl border border-slate-900/10 bg-white/80 p-4 dark:border-white/10 dark:bg-slate-950/70">
              <User className="h-4 w-4 text-violet-600 dark:text-fuchsia-400" />
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Full Name
                </p>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {current?.name || "Samiul"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-slate-900/10 bg-white/80 p-4 dark:border-white/10 dark:bg-slate-950/70">
              <Mail className="h-4 w-4 text-teal-600 dark:text-teal-400" />
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Email
                </p>
                <p className="font-semibold text-slate-900 dark:text-white">
                  {current?.email || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-slate-900/10 bg-white/80 p-4 dark:border-white/10 dark:bg-slate-950/70">
              <Shield className="h-4 w-4 text-amber-500 dark:text-amber-300" />
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Account Role
                </p>
                <p className="font-semibold capitalize text-slate-900 dark:text-white">
                  {current?.role || "user"}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>
    </MotionConfig>
  );
}