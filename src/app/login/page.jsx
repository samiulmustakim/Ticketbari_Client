"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, Mail, Lock } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");
const DEFAULT_AVATAR = "https://i.ibb.co/4pDNDk1/avatar.png";

export default function LoginPage() {
  const router = useRouter();
  const { syncAndLogin, persistAuth, getDashboardPath } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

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
        typeof getDashboardPath === "function" ? getDashboardPath(userObj?.role) : "/";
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
      const googleEmail =
        (prompt("Enter Google account email for BetterAuth demo sync:") || "").trim().toLowerCase();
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
    <section className="min-h-[75vh] flex items-center justify-center py-8">
      <div className="w-full max-w-md glass-panel rounded-3xl p-8 shadow-xl space-y-6">
        <div className="space-y-1.5 text-center">
          <div className="w-12 h-12 rounded-2xl bg-teal-600/15 text-teal-600 flex items-center justify-center mx-auto">
            <LogIn className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Welcome back</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Sign in to access your bookings and dashboard
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleCredentialsLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="premium-btn w-full py-3 rounded-2xl text-sm font-bold disabled:opacity-60"
          >
            {submitting ? "Signing in..." : "Login"}
          </button>
        </form>

        <div className="relative my-2">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-slate-200 dark:border-slate-800" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="px-2 bg-white dark:bg-slate-900 text-slate-400">or</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={submitting}
          className="w-full py-3 px-4 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-teal-500 text-sm font-bold flex items-center justify-center gap-2.5 transition"
        >
          <span>Continue with Google</span>
        </button>

        <p className="text-center text-sm text-slate-500">
          New to TicketBari?{" "}
          <Link href="/register" className="text-teal-600 font-semibold hover:underline">
            Register
          </Link>
        </p>
      </div>
    </section>
  );
}