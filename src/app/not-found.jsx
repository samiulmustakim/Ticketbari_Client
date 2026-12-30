"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, MotionConfig } from "framer-motion";
import {
  Compass,
  Home,
  Ticket,
  ArrowLeft,
  Sparkles,
  ShieldAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";

const PALETTE = ["#d946ef", "#7c3aed", "#06b6d4", "#14b8a6", "#f59e0b"];

function KineticWord({ text, hovered = false, className = "" }) {
  const chars = Array.from(text);

  return (
    <span className={cn("inline-flex items-center select-none", className)}>
      {chars.map((ch, i) => {
        const c = PALETTE[i % PALETTE.length];
        return (
          <motion.span
            key={i}
            initial={false}
            animate={
              hovered
                ? {
                    y: -4,
                    scale: 1.14,
                    color: c,
                  }
                : {
                    y: 0,
                    scale: 1,
                    color: "currentColor",
                  }
            }
            transition={{
              type: "spring",
              stiffness: 460,
              damping: 22,
              delay: hovered ? i * 0.022 : 0,
            }}
            className="inline-block whitespace-pre will-change-transform"
          >
            {ch}
          </motion.span>
        );
      })}
    </span>
  );
}

function OrbitingRim({
  children,
  roundedClass = "rounded-[2rem]",
  className = "",
}) {
  const ref = useRef(null);
  const [glow, setGlow] = useState({ x: 50, y: 50, active: false });

  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setGlow({
      x: Math.round(((e.clientX - r.left) / r.width) * 100),
      y: Math.round(((e.clientY - r.top) / r.height) * 100),
      active: true,
    });
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={() => setGlow((g) => ({ ...g, active: false }))}
      className={cn(
        "relative overflow-hidden p-[2px] shadow-[0_24px_70px_-18px_rgba(109,40,217,0.34)] dark:shadow-[0_24px_70px_-16px_rgba(168,85,247,0.62)]",
        roundedClass,
        className
      )}
    >
      <motion.div
        aria-hidden="true"
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 10, ease: "linear" }}
        style={{
          background:
            "conic-gradient(from 0deg, #ec4899, #8b5cf6, #06b6d4, #10b981, #f59e0b, #ec4899)",
        }}
        className="pointer-events-none absolute -inset-[140%] opacity-85 dark:opacity-95"
      />

      <div
        aria-hidden="true"
        style={{
          opacity: glow.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${glow.x}% ${glow.y}%, rgba(255,255,255,0.9), rgba(236,72,153,0.7) 38%, transparent 75%)`,
        }}
        className="pointer-events-none absolute inset-0 mix-blend-overlay transition-opacity duration-200"
      />

      <div className={cn("relative z-10 h-full w-full", roundedClass)}>
        {children}
      </div>
    </div>
  );
}

export default function NotFoundPage() {
  const router = useRouter();
  const pathname = usePathname();
  const [titleHover, setTitleHover] = useState(false);
  const [homeHover, setHomeHover] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <main className="mx-auto flex min-h-[76vh] max-w-4xl items-center justify-center px-4 py-14 sm:px-6">
        <OrbitingRim roundedClass="rounded-[2.25rem]" className="w-full">
          <section className="relative overflow-hidden rounded-[2.25rem] bg-white/95 px-6 py-12 text-center text-slate-900 backdrop-blur-2xl sm:px-12 sm:py-16 dark:bg-[#080417]/95 dark:text-white">
            {/* Ambient aurora mesh */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(217,70,239,0.12),transparent_52%),radial-gradient(circle_at_bottom_right,rgba(20,184,166,0.14),transparent_55%)] dark:bg-[radial-gradient(circle_at_top_left,rgba(217,70,239,0.22),transparent_52%),radial-gradient(circle_at_bottom_right,rgba(20,184,166,0.18),transparent_55%)]"
            />

            <div className="relative z-10 mx-auto max-w-xl space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-fuchsia-500/30 bg-fuchsia-500/10 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.2em] text-violet-700 dark:border-fuchsia-400/35 dark:text-fuchsia-300">
                <ShieldAlert className="h-3.5 w-3.5" />
                Route Not Found • 404
              </div>

              <motion.div
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                onPointerEnter={() => setTitleHover(true)}
                onPointerLeave={() => setTitleHover(false)}
                className="space-y-2"
              >
                <p className="bg-gradient-to-r from-fuchsia-600 via-violet-600 to-teal-500 bg-clip-text text-7xl font-black tracking-tighter text-transparent sm:text-8xl dark:from-fuchsia-400 dark:via-violet-300 dark:to-teal-300">
                  404
                </p>
                <h1 className="text-2xl font-black tracking-tight sm:text-4xl">
                  <KineticWord text="Destination " hovered={titleHover} />
                  <span className="text-rose-500 dark:text-rose-400">
                    <KineticWord text="Off-Track" hovered={titleHover} />
                  </span>
                </h1>
              </motion.div>

              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                This route could not be found on TicketBari. It is not a login or
                permission issue—
                <span className="mx-1 rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-800 dark:border-white/15 dark:bg-white/10 dark:text-fuchsia-200">
                  {pathname || "/unknown"}
                </span>
                is an invalid route.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <OrbitingRim roundedClass="rounded-full">
                  <Link
                    href="/"
                    onPointerEnter={() => setHomeHover(true)}
                    onPointerLeave={() => setHomeHover(false)}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-fuchsia-600 via-violet-600 to-indigo-600 px-6 py-3 text-xs font-extrabold text-white transition hover:brightness-110"
                  >
                    <Home className="h-4 w-4" />
                    <KineticWord text="Back to Home" hovered={homeHover} />
                    <Sparkles className="h-3.5 w-3.5" />
                  </Link>
                </OrbitingRim>

                <Link
                  href="/tickets"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-xs font-extrabold text-slate-800 shadow-xs transition hover:border-fuchsia-400 dark:border-white/15 dark:bg-white/[0.06] dark:text-white dark:hover:border-fuchsia-400/60"
                >
                  <Ticket className="h-4 w-4 text-violet-600 dark:text-fuchsia-400" />
                  Browse Tickets
                </Link>

                <button
                  type="button"
                  onClick={() => router.back()}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-5 py-3 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/10"
                >
                  <ArrowLeft className="h-4 w-4 text-teal-600 dark:text-teal-300" />
                  Go Back
                </button>
              </div>

              <div className="inline-flex items-center gap-2 pt-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <Compass className="h-3.5 w-3.5 text-violet-500 dark:text-fuchsia-400" />
                Tip: Check the URL spelling or head back to the dashboard.
              </div>
            </div>
          </section>
        </OrbitingRim>
      </main>
    </MotionConfig>
  );
}