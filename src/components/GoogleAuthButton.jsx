"use client";

import { useRef, useState } from "react";
import { createAuthClient } from "better-auth/react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

const authClient = createAuthClient({
  baseURL:
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
});

export default function GoogleAuthButton({
  label = "Continue with Google",
  callbackURL = "/auth/google-callback",
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hovered, setHovered] = useState(false);
  const [spot, setSpot] = useState({ x: 50, y: 50 });
  const btnRef = useRef(null);

  const handleMove = (e) => {
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setSpot({
      x: Math.round(((e.clientX - rect.left) / rect.width) * 100),
      y: Math.round(((e.clientY - rect.top) / rect.height) * 100),
    });
  };

  const handleGoogleAuth = async () => {
    setLoading(true);
    setError("");

    try {
      const origin =
        typeof window !== "undefined"
          ? window.location.origin
          : process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

      const fullCallbackURL = callbackURL.startsWith("http")
        ? callbackURL
        : `${origin}${callbackURL.startsWith("/") ? "" : "/"}${callbackURL}`;

      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: fullCallbackURL,
      });

      if (result?.error) {
        setError(result.error.message || "Google sign-in failed.");
        setLoading(false);
        return;
      }

      if (result?.data?.url && typeof window !== "undefined") {
        window.location.href = result.data.url;
        return;
      }

      setTimeout(() => {
        setLoading(false);
      }, 4000);
    } catch (err) {
      setError(err?.message || "Google sign-in failed.");
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="relative overflow-hidden rounded-2xl p-[1.5px] shadow-sm transition-shadow duration-300 hover:shadow-[0_0_28px_-6px_rgba(217,70,239,0.55)]">
        <motion.div
          aria-hidden="true"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 9, ease: "linear" }}
          style={{
            background:
              "conic-gradient(from 0deg, #ec4899, #8b5cf6, #06b6d4, #10b981, #f59e0b, #ec4899)",
          }}
          className="pointer-events-none absolute -inset-[160%] opacity-65 dark:opacity-85"
        />

        <motion.button
          ref={btnRef}
          type="button"
          disabled={loading}
          whileTap={{ scale: 0.985 }}
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          onPointerMove={handleMove}
          onClick={handleGoogleAuth}
          className="relative z-10 flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-2xl border border-slate-200/90 bg-white px-4 py-3 text-sm font-extrabold text-slate-900 transition-colors duration-200 hover:bg-slate-100 disabled:opacity-60 dark:border-white/15 dark:bg-[#0d0722] dark:text-white dark:hover:bg-[#160c36]"
        >
          <span
            aria-hidden="true"
            style={{
              opacity: hovered ? 1 : 0,
              background: `radial-gradient(150px circle at ${spot.x}% ${spot.y}%, rgba(217,70,239,0.16), transparent 72%)`,
            }}
            className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          />

          <span className="relative z-10 flex items-center gap-2.5">
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin text-fuchsia-500" />
            ) : (
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.28 1.5-1.12 2.77-2.39 3.62v3.01h3.87c2.26-2.08 3.54-5.15 3.54-8.87z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.94-2.91l-3.87-3.01c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.21v3.11C3.19 21.3 7.27 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.27A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.27V6.62H1.21A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.21 5.38l4.06-3.11z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0 7.27 0 3.19 2.7 1.21 6.62l4.06 3.11c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
            )}
            <span>{loading ? "Redirecting to Google..." : label}</span>
          </span>
        </motion.button>
      </div>

      {error && (
        <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}