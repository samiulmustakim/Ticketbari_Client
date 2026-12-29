"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { LogIn, Mail, Lock, Sparkles, ArrowRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");
const DEFAULT_AVATAR = "https://i.ibb.co/4pDNDk1/avatar.png";

export default function LoginPage() {
  const router = useRouter();
  const { syncAndLogin, persistAuth, getDashboardPath } = useAuth();
  const cardRef = useRef(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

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
      } else {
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

  const handleGoogleLogin = async () => {
    setError("");
    setSubmitting(true);
    try {
      const googleEmail = (
        prompt("Enter Google account email for BetterAuth demo sync:") || ""
      )
        .trim()
        .toLowerCase();
      if (!googleEmail.includes("@")) {
        setError("Please enter a valid Google email.");
        return;
      }

      if (typeof syncAndLogin === "function") {
        await syncAndLogin({
          name: googleEmail.split("@")[0],
          email: googleEmail,
          photoURL: DEFAULT_AVATAR,
        });
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Google sign-in failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <section className="relative flex min-h-[82vh] items-center justify-center px-4 py-12">
        <motion.div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          initial={{ opacity: 0, y: 36, scale: 0.96, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="aurora-card w-full max-w-md space-y-6 p-8"
        >
          <div className="relative z-10 space-y-2 text-center">
            <motion.div
              whileHover={{ scale: 1.08, rotate: 6 }}
              className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-600 via-violet-600 to-teal-400 text-white shadow-[0_14px_32px_-8px_rgba(168,85,247,0.85)]"
            >
              <LogIn className="h-6 w-6" />
            </motion.div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/25 bg-violet-500/10 px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-violet-700 dark:border-fuchsia-400/30 dark:bg-fuchsia-500/10 dark:text-fuchsia-300">
              <Sparkles className="h-3 w-3 text-amber-500 dark:text-amber-300" />
              Secure Access
            </div>
            <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
              Welcome <span className="text-gradient-aurora">back</span>
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Sign in to access your bookings and dashboard
            </p>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="relative z-10 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-sm font-medium text-rose-600 dark:text-rose-300"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <form
            onSubmit={handleCredentialsLogin}
            className="relative z-10 space-y-4"
          >
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-violet-500 dark:text-fuchsia-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-2xl border border-slate-900/15 bg-white/85 py-3 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/25 dark:border-white/15 dark:bg-slate-950/75 dark:text-white dark:focus:border-fuchsia-400"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-teal-500 dark:text-teal-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  className="w-full rounded-2xl border border-slate-900/15 bg-white/85 py-3 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/25 dark:border-white/15 dark:bg-slate-950/75 dark:text-white dark:focus:border-fuchsia-400"
                />
              </div>
            </div>

            <motion.button
              type="submit"
              whileTap={{ scale: 0.98 }}
              disabled={submitting}
              className="premium-btn flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold disabled:opacity-60"
            >
              <span>{submitting ? "Signing in..." : "Login"}</span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </form>

          <div className="relative z-10 my-1">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-900/10 dark:border-white/10" />
            </div>
            <div className="relative flex justify-center text-[11px] font-bold uppercase tracking-widest">
              <span className="rounded-full bg-white/90 px-3 text-slate-500 dark:bg-[#0b061a] dark:text-slate-400">
                or
              </span>
            </div>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={handleGoogleLogin}
            disabled={submitting}
            className="relative z-10 flex w-full items-center justify-center gap-2.5 rounded-2xl border border-slate-900/15 bg-white/85 px-4 py-3 text-sm font-bold text-slate-900 transition hover:border-violet-500/50 hover:bg-white dark:border-white/15 dark:bg-white/[0.05] dark:text-white dark:hover:border-fuchsia-400/60 dark:hover:bg-white/[0.1]"
          >
            <span>Continue with Google</span>
          </motion.button>

          <p className="relative z-10 text-center text-sm text-slate-600 dark:text-slate-400">
            New to TicketBari?{" "}
            <Link
              href="/register"
              className="font-bold text-violet-600 hover:underline dark:text-fuchsia-300"
            >
              Register
            </Link>
          </p>
        </motion.div>
      </section>
    </MotionConfig>
  );
}