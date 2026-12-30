"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import {
  ArrowUpRight,
  CalendarClock,
  MapPin,
  Plane,
  Train,
  Bus,
  Ship,
  Sparkles,
  PackageCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const TYPE_META = {
  Plane: { icon: Plane, badge: "from-sky-600 to-indigo-700" },
  Flight: { icon: Plane, badge: "from-sky-600 to-indigo-700" },
  Train: { icon: Train, badge: "from-emerald-600 to-teal-700" },
  Bus: { icon: Bus, badge: "from-amber-500 to-orange-600" },
  Launch: { icon: Ship, badge: "from-fuchsia-600 to-purple-700" },
};

function formatUSD(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
}

function normalizeType(rawType) {
  const val = String(rawType || "Bus").trim().toLowerCase();
  if (val === "plane" || val === "flight") return "Plane";
  if (val === "train") return "Train";
  if (val === "launch" || val === "ship") return "Launch";
  return "Bus";
}

function formatSchedule(ticket) {
  if (ticket?.schedule) return ticket.schedule;
  const raw = ticket?.departureDateTime || ticket?.departureDate;
  if (!raw) return "Daily Departure";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw);
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function TicketCard({ ticket, index }) {
  const typeKey = normalizeType(ticket?.transportType || ticket?.type);
  const meta = TYPE_META[typeKey] || TYPE_META.Bus;
  const TypeIcon = meta.icon;

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * 100;
    const my = ((e.clientY - rect.top) / rect.height) * 100;
    e.currentTarget.style.setProperty("--mx", `${mx}%`);
    e.currentTarget.style.setProperty("--my", `${my}%`);
  };

  const ticketId = ticket?._id || ticket?.id || "";
  const href = ticketId ? `/tickets/${ticketId}` : "/tickets";

  const perksText = Array.isArray(ticket?.perks)
    ? ticket.perks.join(" · ")
    : ticket?.perks || "AC Cabin · Priority Boarding · Instant E-Ticket";

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.06, 0.25) }}
      onPointerMove={handlePointerMove}
      className="aurora-card group relative flex w-[310px] shrink-0 flex-col justify-between p-3.5 sm:w-[340px] lg:w-auto"
    >
      <div className="relative z-10 mb-2.5 flex items-center justify-between gap-2 px-1">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/25 bg-violet-500/10 px-3 py-1 text-[10px] font-black tracking-wider text-violet-800 uppercase dark:border-fuchsia-400/40 dark:bg-fuchsia-500/15 dark:text-fuchsia-200">
          <Sparkles className="h-3 w-3 text-amber-500 dark:text-amber-300" />
          Spotlight #{index + 1}
        </span>

        <span className="text-[10px] font-extrabold tracking-widest text-amber-600 uppercase dark:text-amber-300">
          Featured
        </span>
      </div>

      <div className="relative z-10 overflow-hidden rounded-2xl border border-slate-900/10 bg-slate-100 dark:border-white/10 dark:bg-slate-950">
        <img
          src={
            ticket?.image ||
            ticket?.photo ||
            "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1200&q=80"
          }
          alt={ticket?.title || "Ticket"}
          referrerPolicy="no-referrer"
          className="h-48 w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-black/25 dark:from-[#09051a] dark:via-transparent dark:to-black/35" />

        <span
          className={cn(
            "absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-gradient-to-r px-3 py-1 text-xs font-extrabold text-white shadow-lg backdrop-blur-md",
            meta.badge
          )}
        >
          <TypeIcon className="h-3.5 w-3.5" />
          {typeKey}
        </span>

        <span className="absolute top-3 right-3 rounded-full border border-white/30 bg-slate-900/85 px-3 py-1 text-xs font-black text-amber-200 shadow-lg backdrop-blur-md dark:border-fuchsia-300/40 dark:bg-[#140a2e]/90 dark:text-fuchsia-200">
          {formatUSD(ticket?.price ?? ticket?.fare)}
        </span>

        <div className="absolute right-3 bottom-2.5 left-3 flex items-center justify-between gap-2 text-[11px] font-bold text-white">
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-950/70 px-2.5 py-0.5 backdrop-blur-md">
            <CalendarClock className="h-3 w-3 text-amber-300" />
            {formatSchedule(ticket)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-950/70 px-2.5 py-0.5 backdrop-blur-md">
            <PackageCheck className="h-3 w-3 text-teal-300" />
            Qty: {ticket?.quantity ?? ticket?.availableQuantity ?? 0}
          </span>
        </div>
      </div>

      <div className="relative z-10 mt-3.5 flex flex-1 flex-col justify-between space-y-3 px-1">
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-violet-700 dark:text-fuchsia-300">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-fuchsia-600 dark:text-fuchsia-400" />
            <span className="truncate">
              {ticket?.fromLocation || ticket?.from || "Dhaka"} →{" "}
              {ticket?.toLocation || ticket?.to || "Cox's Bazar"}
            </span>
          </div>

          <h3 className="line-clamp-1 text-base font-black text-slate-900 dark:text-white">
            {ticket?.title || "Express Ticket"}
          </h3>

          <p className="line-clamp-1 text-xs text-slate-600 dark:text-slate-400">
            {perksText}
          </p>
        </div>

        <Link
          href={href}
          className="premium-btn flex w-full items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-extrabold"
        >
          <span>See Details</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </motion.article>
  );
}

export default function AdvertisedTickets({ tickets: initialTickets = [] }) {
  const [list, setList] = useState(
    Array.isArray(initialTickets) ? initialTickets.slice(0, 6) : []
  );

  useEffect(() => {
    if (Array.isArray(initialTickets) && initialTickets.length > 0) {
      setList(initialTickets.slice(0, 6));
      return;
    }

    let ignore = false;
    async function loadAdvertised() {
      try {
        const res = await fetch(`${API_BASE}/api/tickets/advertised`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json().catch(() => ({}));
        const raw = Array.isArray(data) ? data : data.tickets || data.data || [];
        if (!ignore) setList(raw.slice(0, 6));
      } catch (err) {
        console.error("Failed to load advertised tickets:", err);
      }
    }

    loadAdvertised();
    return () => {
      ignore = true;
    };
  }, [initialTickets]);

  if (list.length === 0) return null;

  return (
    <MotionConfig reducedMotion="user">
      <section className="space-y-5 rounded-[2rem] border border-slate-900/10 bg-white/75 p-4 shadow-[0_20px_50px_-28px_rgba(15,23,42,0.18)] backdrop-blur-xl sm:p-6 dark:border-white/10 dark:bg-[#09051a]/70 dark:shadow-[0_24px_70px_-30px_rgba(0,0,0,0.85)]">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-black tracking-[0.22em] text-violet-700 uppercase dark:text-fuchsia-400">
              Featured Picks
            </p>
            <h2 className="text-gradient-aurora text-3xl font-black tracking-tight sm:text-4xl">
              Advertisement
            </h2>
          </div>

          <Link
            href="/tickets"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/15 bg-white px-4 py-2 text-xs font-bold text-slate-800 transition hover:border-violet-500/50 hover:text-violet-700 dark:border-white/15 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:border-fuchsia-400/50 dark:hover:text-white"
          >
            View All Routes
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="-mx-2 flex gap-4 overflow-x-auto px-2 pt-2 pb-5 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:px-0">
          {list.map((ticket, index) => (
            <TicketCard
              key={ticket?._id || ticket?.id || index}
              ticket={ticket}
              index={index}
            />
          ))}
        </div>
      </section>
    </MotionConfig>
  );
}