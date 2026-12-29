"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Clock, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

function formatRemaining(targetDate, nowMs) {
  const targetMs = new Date(targetDate).getTime();
  if (Number.isNaN(targetMs)) {
    return {
      expired: false,
      pending: true,
      text: "Schedule pending",
      segments: [],
    };
  }

  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return {
      expired: true,
      pending: false,
      text: "Departure Passed",
      segments: [],
    };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  return {
    expired: false,
    pending: false,
    text: `${days}d ${hours}h ${mins}m ${secs}s`,
    segments: [
      { label: "D", value: String(days).padStart(2, "0") },
      { label: "H", value: String(hours).padStart(2, "0") },
      { label: "M", value: String(mins).padStart(2, "0") },
      { label: "S", value: String(secs).padStart(2, "0") },
    ],
  };
}

export default function Countdown({ targetDate, compact = false }) {
  const [timeLeft, setTimeLeft] = useState({
    expired: false,
    pending: false,
    text: "Live countdown",
    segments: [],
  });

  useEffect(() => {
    const update = () => {
      setTimeLeft(formatRemaining(targetDate, Date.now()));
    };

    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const pulseKey = useMemo(() => timeLeft.text, [timeLeft.text]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 28 }}
      className={cn(
        "group relative inline-flex items-center gap-2 overflow-hidden rounded-full font-semibold tracking-tight select-none",
        compact ? "px-2.5 py-1 text-[11px]" : "px-4 py-2 text-xs sm:text-sm",
        timeLeft.expired
          ? "border border-rose-500/40 bg-gradient-to-r from-rose-500/20 via-pink-500/15 to-rose-500/20 text-rose-300 shadow-[0_0_24px_-8px_rgba(244,63,94,0.6)]"
          : "border border-fuchsia-400/35 bg-gradient-to-r from-violet-950/85 via-fuchsia-950/75 to-teal-950/80 text-amber-200 shadow-[0_0_28px_-10px_rgba(168,85,247,0.75)]"
      )}
    >
      <span
        className={cn(
          "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100",
          timeLeft.expired
            ? "bg-[radial-gradient(circle_at_center,rgba(244,63,94,0.32),transparent_70%)]"
            : "bg-[radial-gradient(circle_at_center,rgba(250,204,21,0.22),rgba(168,85,247,0.25)_55%,transparent_75%)]"
        )}
      />

      <span className="relative flex items-center justify-center">
        {!timeLeft.expired && !timeLeft.pending && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400/35" />
        )}
        <Clock
          className={cn(
            "relative shrink-0",
            compact ? "h-3.5 w-3.5" : "h-4 w-4",
            timeLeft.expired ? "text-rose-400" : "text-amber-300"
          )}
        />
      </span>

      {timeLeft.segments.length > 0 ? (
        <span className="relative flex items-center gap-1 font-mono tabular-nums">
          {timeLeft.segments.map((seg, idx) => (
            <span key={seg.label} className="inline-flex items-center gap-0.5">
              <motion.span
                key={`${seg.label}-${seg.value}`}
                initial={{ y: -5, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-md bg-white/10 px-1.5 py-0.5 text-[11px] font-bold text-white shadow-inner"
              >
                {seg.value}
              </motion.span>
              <span className="text-[10px] font-sans font-semibold text-fuchsia-200/80">
                {seg.label}
              </span>
              {idx < timeLeft.segments.length - 1 && (
                <span className="mx-0.5 text-fuchsia-300/60">:</span>
              )}
            </span>
          ))}
        </span>
      ) : (
        <span key={pulseKey} className="relative">
          {timeLeft.text}
        </span>
      )}

      {!compact && !timeLeft.expired && (
        <Sparkles className="relative h-3.5 w-3.5 text-teal-300/90" />
      )}
    </motion.div>
  );
}