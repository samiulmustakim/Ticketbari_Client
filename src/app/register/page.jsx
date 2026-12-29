"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { Upload, User, Mail, Lock, Sparkles, ArrowRight } from "lucide-react";

const DEFAULT_AVATAR = "https://i.ibb.co/4pDNDk1/avatar.png";
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function RegisterPage() {
  const router = useRouter();
  const cardRef = useRef(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(DEFAULT_AVATAR);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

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

      if (data?.user) {
        localStorage.setItem("ticketbari_user", JSON.stringify(data.user));
      }
      if (data?.token) {
        localStorage.setItem("ticketbari_token", data.token);
      }

      router.push("/dashboard/user/profile");
      router.refresh();
    } catch {
      setError("Network error while registering. Check port 8000 backend.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="flex min-h-[85vh] items-center justify-center px-4 py-12">
        <motion.div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          initial={{ opacity: 0, y: 36, scale: 0.96, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="aurora-card w-full max-w-md space-y-6 p-8"
        >
          <div className="relative z-10 space-y-1.5 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/25 bg-violet-500/10 px-3 py-1 text-xs font-bold text-violet-700 dark:border-fuchsia-400/30 dark:bg-fuchsia-500/10 dark:text-fuchsia-300">
              <Sparkles className="h-3.5 w-3.5 text-amber-500 dark:text-amber-300" />
              TicketBari Account
            </span>
            <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
              Create your <span className="text-gradient-aurora">account</span>
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Add a profile photo so it shows across your dashboard
            </p>
          </div>

          <form onSubmit={handleSubmit} className="relative z-10 space-y-4">
            <div className="flex flex-col items-center gap-3">
              <motion.div whileHover={{ scale: 1.06 }} className="relative">
                <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-fuchsia-500 via-violet-500 to-teal-400 opacity-75 blur-sm" />
                <img
                  src={previewUrl}
                  alt="Profile preview"
                  className="relative h-24 w-24 rounded-full border-2 border-white/80 object-cover shadow-lg dark:border-slate-900"
                />
              </motion.div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-900/15 bg-slate-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-violet-600 dark:border-white/15 dark:bg-white/[0.08] dark:hover:bg-fuchsia-600">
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

            <div className="relative">
              <User className="absolute top-3.5 left-3.5 h-4 w-4 text-violet-500 dark:text-fuchsia-400" />
              <input
                type="text"
                required
                placeholder="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-2xl border border-slate-900/15 bg-white/85 py-3 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/25 dark:border-white/15 dark:bg-slate-950/75 dark:text-white dark:focus:border-fuchsia-400"
              />
            </div>

            <div className="relative">
              <Mail className="absolute top-3.5 left-3.5 h-4 w-4 text-teal-500 dark:text-teal-400" />
              <input
                type="email"
                required
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl border border-slate-900/15 bg-white/85 py-3 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/25 dark:border-white/15 dark:bg-slate-950/75 dark:text-white dark:focus:border-fuchsia-400"
              />
            </div>

            <div className="relative">
              <Lock className="absolute top-3.5 left-3.5 h-4 w-4 text-amber-500 dark:text-amber-300" />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Password (min 6 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl border border-slate-900/15 bg-white/85 py-3 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/25 dark:border-white/15 dark:bg-slate-950/75 dark:text-white dark:focus:border-fuchsia-400"
              />
            </div>

            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-300"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>

            <motion.button
              type="submit"
              whileTap={{ scale: 0.98 }}
              disabled={submitting}
              className="premium-btn flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold disabled:opacity-60"
            >
              <span>{submitting ? "Creating account..." : "Register"}</span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </form>

          <p className="relative z-10 text-center text-xs text-slate-600 dark:text-slate-400">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-bold text-violet-600 hover:underline dark:text-fuchsia-300"
            >
              Sign in
            </Link>
          </p>
        </motion.div>
      </main>
    </MotionConfig>
  );
}