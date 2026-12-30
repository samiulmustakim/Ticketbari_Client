"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { LogIn, Mail, Lock, Sparkles, ArrowRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import GoogleAuthButton from "@/components/GoogleAuthButton";
import {
  KineticWord,
  OrbitingRim,
  UltraAuthCard,
} from "@/components/AuthAuroraPrimitives";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

export default function LoginPage() {
  const router = useRouter();
  const { persistAuth, getDashboardPath } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [titleHover, setTitleHover] = useState(false);
  const [ctaHover, setCtaHover] = useState(false);

  const handleCredentialsLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const cleanEmail = email.trim().toLowerCase();
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: cleanEmail, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.message || "Login failed. Please check credentials.");
        return;
      }

      const userObj = data?.user;
      const token = data?.token || null;

      if (typeof persistAuth === "function") {
        persistAuth(userObj, token);
      } else if (typeof window !== "undefined") {
        localStorage.setItem("ticketbari_user", JSON.stringify(userObj));
        if (token) localStorage.setItem("ticketbari_token", token);
      }

      const nextPath =
        typeof getDashboardPath === "function"
          ? getDashboardPath(userObj?.role)
          : "/";
      router.push(nextPath || "/");
      router.refresh();
    } catch {
      setError(`Network error while logging in. Check ${API_BASE} backend.`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <section className="relative flex min-h-[84vh] items-center justify-center px-4 py-12">
        <UltraAuthCard>
          <div className="space-y-6">
            {/* Header */}
            <div
              onPointerEnter={() => setTitleHover(true)}
              onPointerLeave={() => setTitleHover(false)}
              className="space-y-2.5 text-center"
            >
              <motion.div
                animate={
                  titleHover
                    ? { y: [0, -5, 0], rotate: [0, -6, 6, 0], scale: 1.06 }
                    : { y: 0, rotate: 0, scale: 1 }
                }
                transition={{ duration: 0.55 }}
                className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-600 via-violet-600 to-teal-400 text-white shadow-[0_14px_32px_-8px_rgba(168,85,247,0.85)]"
              >
                <LogIn className="h-6 w-6" />
              </motion.div>

              <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/25 bg-violet-500/10 px-3.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.22em] text-violet-700 dark:border-fuchsia-400/35 dark:bg-fuchsia-500/12 dark:text-fuchsia-300">
                <Sparkles className="h-3 w-3 text-amber-500 dark:text-amber-300" />
                Secure Access
              </div>

              <h1 className="text-3xl font-black tracking-tight sm:text-[2.15rem]">
                <KineticWord text="Welcome " hovered={titleHover} />
                <span className="bg-gradient-to-r from-fuchsia-600 via-violet-600 to-teal-500 bg-clip-text text-transparent dark:from-fuchsia-400 dark:via-violet-300 dark:to-teal-300">
                  <KineticWord text="back" hovered={titleHover} />
                </span>
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300/85">
                Sign in to access your bookings and dashboard
              </p>
            </div>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="rounded-2xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-700 dark:text-rose-300"
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form */}
            <form onSubmit={handleCredentialsLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Email
                </label>
                <div className="group relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-violet-600 transition-transform duration-200 group-focus-within:scale-110 dark:text-fuchsia-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/90 py-3 pr-4 pl-10 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-500/15 dark:border-white/15 dark:bg-white/[0.05] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-fuchsia-400 dark:focus:bg-slate-950/90 dark:focus:ring-fuchsia-500/20"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Password
                </label>
                <div className="group relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-teal-600 transition-transform duration-200 group-focus-within:scale-110 dark:text-teal-300" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Your password"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/90 py-3 pr-4 pl-10 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-500/15 dark:border-white/15 dark:bg-white/[0.05] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-fuchsia-400 dark:focus:bg-slate-950/90 dark:focus:ring-fuchsia-500/20"
                  />
                </div>
              </div>

              <OrbitingRim roundedClass="rounded-2xl" speed={7}>
                <motion.button
                  type="submit"
                  disabled={submitting}
                  whileTap={{ scale: 0.985 }}
                  onPointerEnter={() => setCtaHover(true)}
                  onPointerLeave={() => setCtaHover(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-fuchsia-600 via-violet-600 to-indigo-600 py-3.5 text-sm font-extrabold text-white transition hover:brightness-110 disabled:opacity-60"
                >
                  <KineticWord
                    text={submitting ? "Signing in..." : "Login"}
                    hovered={ctaHover}
                  />
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </motion.button>
              </OrbitingRim>
            </form>

            {/* Divider */}
            <div className="relative py-0.5">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-200 dark:border-white/12" />
              </div>
              <div className="relative flex justify-center text-[11px] font-extrabold uppercase tracking-[0.2em]">
                <span className="rounded-full border border-slate-200/80 bg-white px-3.5 py-0.5 text-slate-500 dark:border-white/10 dark:bg-[#0c0620] dark:text-slate-300">
                  or
                </span>
              </div>
            </div>

            {/* Google OAuth */}
            <GoogleAuthButton
              label="Continue with Google"
              callbackURL="/auth/google-callback"
            />

            <p className="text-center text-sm text-slate-600 dark:text-slate-300/85">
              New to TicketBari?{" "}
              <Link
                href="/register"
                className="font-extrabold text-violet-700 underline-offset-4 hover:underline dark:text-fuchsia-300"
              >
                Register
              </Link>
            </p>
          </div>
        </UltraAuthCard>
      </section>
    </MotionConfig>
  );
}