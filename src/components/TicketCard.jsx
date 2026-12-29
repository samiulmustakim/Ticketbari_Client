"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Bus,
  Train,
  Ship,
  Plane,
  Clock,
  MapPin,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";
import { formatUSD } from "@/lib/currency";
import { cn } from "@/lib/utils";

const TRANSPORT_META = {
  Bus: { icon: Bus, label: "Bus" },
  Train: { icon: Train, label: "Train" },
  Launch: { icon: Ship, label: "Launch" },
  Plane: { icon: Plane, label: "Plane" },
};

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80";

function formatDeparture(value) {
  if (!value) return "Flexible schedule";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function TicketCard({ ticket, showPerUnit = false }) {
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  const modeKey = ticket?.transportType || "Bus";
  const mode = TRANSPORT_META[modeKey] || TRANSPORT_META.Bus;
  const ModeIcon = mode.icon;
  const perks = Array.isArray(ticket?.perks) ? ticket.perks.slice(0, 3) : [];

  return (
    <motion.article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="aurora-card group flex h-full flex-col overflow-hidden rounded-3xl"
    >
      <div className="relative h-48 w-full overflow-hidden bg-slate-900">
        <img
          src={ticket?.image || DEFAULT_IMAGE}
          alt={ticket?.title || "Ticket"}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070414]/85 via-transparent to-transparent" />

        <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/75 px-3 py-1 text-xs font-bold text-white backdrop-blur-md">
          <ModeIcon className="h-3.5 w-3.5 text-teal-300" />
          <span>{mode.label}</span>
        </div>

        <div className="absolute top-3 right-3 rounded-full bg-gradient-to-r from-fuchsia-600 via-violet-600 to-teal-500 px-3.5 py-1 text-xs font-black text-white shadow-lg">
          {formatUSD(ticket?.price, { perUnit: showPerUnit })}
        </div>

        <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-200">
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-950/75 px-2.5 py-1 backdrop-blur-md">
            <Clock className="h-3 w-3 text-amber-300" />
            {formatDeparture(ticket?.departureDateTime)}
          </span>
          <span className="rounded-full bg-slate-950/75 px-2.5 py-1 backdrop-blur-md">
            Qty: {Number(ticket?.quantity ?? 0)}
          </span>
        </div>
      </div>

      <div className="relative z-10 flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400">
              <MapPin className="h-3.5 w-3.5 text-fuchsia-400" />
              {ticket?.fromLocation || "Origin"} → {ticket?.toLocation || "Destination"}
            </span>
            {ticket?.isAdvertised && (
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                <Sparkles className="h-3 w-3" />
                Featured
              </span>
            )}
          </div>

          <h3 className="line-clamp-1 text-lg font-extrabold text-slate-900 dark:text-white">
            {ticket?.title || "Express Ticket"}
          </h3>

          {perks.length > 0 && (
            <p className="line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
              {perks.join(" • ")}
            </p>
          )}
        </div>

        <Link
          href={`/tickets/${ticket?._id || ""}`}
          className={cn(
            "premium-btn inline-flex w-full items-center justify-center gap-1.5 rounded-2xl px-4 py-2.5 text-sm font-bold"
          )}
        >
          <span>See Details</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </motion.article>
  );
}