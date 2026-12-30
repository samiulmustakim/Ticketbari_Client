"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { Upload, User, Mail, Lock, Sparkles, ArrowRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import GoogleAuthButton from "@/components/GoogleAuthButton";
import {
  KineticWord,
  OrbitingRim,
  UltraAuthCard,
} from "@/components/AuthAuroraPrimitives";

const DEFAULT_AVATAR = "https://i.ibb.co/4pDNDk1/avatar.png";
const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

export default function RegisterPage() {
  const router = useRouter();
  const { persistAuth, getDashboardPath } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(DEFAULT_AVATAR);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [titleHover, setTitleHover] = useState(false);
  const [ctaHover, setCtaHover] = useState(false);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function uploadToImgBB(file) {
    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) return DEFAULT_AVATAR;

    const formData = new FormData();
    formData.append("image", file);

    const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    if (res.ok && data?.success && data?.data?.display_url) {
      return data.data.display_url;
    }
    return DEFAULT_AVATAR;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const photoURL = imageFile
        ? await uploadToImgBB(imageFile)
        : DEFAULT_AVATAR;

      const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          photoURL,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.message || "Register failed");
        return;
      }

      const userObj = data?.user;
      const token = data?.token || null;

      if (typeof persistAuth === "function") {
        persistAuth(userObj, token);
      } else if (typeof window !== "undefined") {
        if (userObj) {
          localStorage.setItem("ticketbari_user", JSON.stringify(userObj));
        }
        if (token) localStorage.setItem("ticketbari_token", token);
      }

      const nextPath =
        typeof getDashboardPath === "function"
          ? getDashboardPath(userObj?.role)
          : "/dashboard/user/profile";
      router.push(nextPath || "/dashboard/user/profile");
      router.refresh();
    } catch {
      setError(`Network error while registering. Check ${API_BASE} backend.`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="flex min-h-[86vh] items-center justify-center px-4 py-12">
        <UltraAuthCard>
          <div className="space-y-6">
            {/* Header */}
            <div
              onPointerEnter={() => setTitleHover(true)}
              onPointerLeave={() => setTitleHover(false)}
              className="space-y-2 text-center"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/25 bg-violet-500/10 px-3.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.22em] text-violet-700 dark:border-fuchsia-400/35 dark:bg-fuchsia-500/12 dark:text-fuchsia-300">
                <Sparkles className="h-3 w-3 text-amber-500 dark:text-amber-300" />
                TicketBari Account
              </span>

              <h1 className="text-3xl font-black tracking-tight sm:text-[2.1rem]">
                <KineticWord text="Create your " hovered={titleHover} />
                <span className="bg-gradient-to-r from-fuchsia-600 via-violet-600 to-teal-500 bg-clip-text text-transparent dark:from-fuchsia-400 dark:via-violet-300 dark:to-teal-300">
                  <KineticWord text="account" hovered={titleHover} />
                </span>
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300/85">
                Add a profile photo so it shows across your dashboard
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Avatar */}
              <div className="flex flex-col items-center gap-3">
                <motion.div
                  whileHover={{ scale: 1.07, rotate: 2 }}
                  transition={{ type: "spring", stiffness: 360, damping: 20 }}
                  className="relative"
                >
                  <OrbitingRim roundedClass="rounded-full" speed={8}>
                    <img
                      src={previewUrl}
                      alt="Profile preview"
                      className="h-24 w-24 rounded-full bg-slate-100 object-cover dark:bg-slate-900"
                    />
                  </OrbitingRim>
                </motion.div>

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-slate-900 px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-violet-700 dark:border-white/15 dark:bg-white/[0.08] dark:hover:bg-fuchsia-600">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Choose Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="group relative">
                <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-violet-600 transition-transform duration-200 group-focus-within:scale-110 dark:text-fuchsia-400" />
                <input
                  type="text"
                  required
                  placeholder="Full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/90 py-3 pr-4 pl-10 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-500/15 dark:border-white/15 dark:bg-white/[0.05] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-fuchsia-400 dark:focus:bg-slate-950/90 dark:focus:ring-fuchsia-500/20"
                />
              </div>

              <div className="group relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-teal-600 transition-transform duration-200 group-focus-within:scale-110 dark:text-teal-300" />
                <input
                  type="email"
                  required
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/90 py-3 pr-4 pl-10 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-500/15 dark:border-white/15 dark:bg-white/[0.05] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-fuchsia-400 dark:focus:bg-slate-950/90 dark:focus:ring-fuchsia-500/20"
                />
              </div>

              <div className="group relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-amber-500 transition-transform duration-200 group-focus-within:scale-110 dark:text-amber-300" />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Password (min 6 chars)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/90 py-3 pr-4 pl-10 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-500/15 dark:border-white/15 dark:bg-white/[0.05] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-fuchsia-400 dark:focus:bg-slate-950/90 dark:focus:ring-fuchsia-500/20"
                />
              </div>

              <AnimatePresence>
                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300"
                  >
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>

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
                    text={submitting ? "Creating account..." : "Register"}
                    hovered={ctaHover}
                  />
                  <ArrowRight className="h-4 w-4" />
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

            <p className="text-center text-xs text-slate-600 dark:text-slate-300/85">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-extrabold text-violet-700 underline-offset-4 hover:underline dark:text-fuchsia-300"
              >
                Sign in
              </Link>
            </p>
          </div>
        </UltraAuthCard>
      </main>
    </MotionConfig>
  );
}