"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

function formatRemaining(targetDate, nowMs) {
  const targetMs = new Date(targetDate).getTime();
  if (Number.isNaN(targetMs)) {
    return { expired: false, text: "Schedule pending" };
  }

  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { expired: true, text: "Departure Passed" };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  return {
    expired: false,
    text: `${days}d ${hours}h ${mins}m ${secs}s`,
  };
}

export default function Countdown({ targetDate, compact = false }) {
  const [timeLeft, setTimeLeft] = useState({
    expired: false,
    text: "Live countdown",
  });

  useEffect(() => {
    const update = () => {
      setTimeLeft(formatRemaining(targetDate, Date.now()));
    };

    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${
        compact ? "px-2.5 py-1 text-xs" : "px-4 py-2 text-sm"
      } ${
        timeLeft.expired
          ? "bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30"
          : "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30"
      }`}
    >
      <Clock className={compact ? "w-3.5 h-3.5" : "w-4 h-4"} />
      <span>{timeLeft.text}</span>
    </div>
  );
}