"use client";

import { useRef } from "react";
import { motion, MotionConfig } from "framer-motion";
import { ShieldCheck, Zap, Headphones, Sparkles } from "lucide-react";

const PILLARS = [
  {
    icon: ShieldCheck,
    badge: "01 • Verified",
    title: "Admin-Verified Operators",
    description:
      "Every listing goes through verification and fraud monitoring before reaching travelers.",
    accent:
      "from-emerald-500/20 to-teal-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-500/30",
    glow: "rgba(16, 185, 129, 0.28)",
    fromX: -36,
  },
  {
    icon: Zap,
    badge: "02 • Instant",
    title: "Instant Booking & Stripe Pay",
    description:
      "Request seats in seconds and complete checkout securely once your vendor accepts.",
    accent:
      "from-fuchsia-500/20 to-violet-500/10 text-fuchsia-600 dark:text-fuchsia-300 border-fuchsia-500/30",
    glow: "rgba(217, 70, 239, 0.3)",
    fromX: 0,
  },
  {
    icon: Headphones,
    badge: "03 • Live Sync",
    title: "Live Departure Tracking",
    description:
      "Real-time countdowns and transparent transaction receipts inside your dashboard.",
    accent:
      "from-indigo-500/20 to-sky-500/10 text-indigo-600 dark:text-sky-300 border-indigo-500/30",
    glow: "rgba(99, 102, 241, 0.3)",
    fromX: 36,
  },
];

function PillarCard({ item, index }) {
  const cardRef = useRef(null);
  const Icon = item.icon;

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rotateY = (x / rect.width - 0.5) * 9;
    const rotateX = (0.5 - y / rect.height) * 9;
    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);
    el.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-6px)`;
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform =
      "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)";
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, x: item.fromX, y: 24, scale: 0.97 }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.55,
        delay: index * 0.09,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="aurora-card group relative overflow-hidden rounded-3xl p-6 transition-transform duration-300 ease-out"
    >
      <div
        className="pointer-events-none absolute -top-16 -right-16 h-36 w-36 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: item.glow }}
      />

      <div className="relative z-10 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <motion.div
            whileHover={{ scale: 1.12, rotate: -6 }}
            transition={{ type: "spring", stiffness: 320, damping: 18 }}
            className={`flex h-12 w-12 items-center justify-center rounded-2xl border bg-gradient-to-br ${item.accent}`}
          >
            <Icon className="h-6 w-6" />
          </motion.div>
          <span className="rounded-full border border-slate-900/10 bg-white/70 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300">
            {item.badge}
          </span>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
            {item.title}
          </h3>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {item.description}
          </p>
        </div>

        <div className="h-0.5 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
          <div className="h-full w-0 bg-gradient-to-r from-fuchsia-500 via-violet-500 to-teal-400 transition-all duration-500 group-hover:w-full" />
        </div>
      </div>
    </motion.div>
  );
}

export default function WhyChooseUs() {
  const panelRef = useRef(null);

  const handlePanelMove = (e) => {
    const el = panelRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="about"
        ref={panelRef}
        onMouseMove={handlePanelMove}
        className="aurora-card relative overflow-hidden rounded-[2.2rem] p-7 md:p-12"
      >
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-teal-400/15 blur-3xl" />

        <div className="relative z-10 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl space-y-2"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/25 bg-violet-500/10 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.2em] text-violet-700 dark:border-fuchsia-400/35 dark:bg-fuchsia-500/10 dark:text-fuchsia-300">
              <Sparkles className="h-3.5 w-3.5 text-teal-400" />
              Trust &amp; Reliability
            </span>
            <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white md:text-4xl">
              Why <span className="text-gradient-aurora">Choose Us?</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {PILLARS.map((item, idx) => (
              <PillarCard key={item.title} item={item} index={idx} />
            ))}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}