"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  Search,
  MapPin,
  Bus,
  Train,
  Ship,
  Plane,
  ArrowUpDown,
  Clock,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Loader2,
  ArrowUpRight,
  SlidersHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatUSD } from "@/lib/currency";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");
const DEFAULT_TICKET_IMG = "https://i.ibb.co/4pDNDk1/avatar.png";
const PER_PAGE = 6;

function TransportIcon({ type, className = "w-4 h-4" }) {
  const key = String(type || "").toLowerCase();
  if (key.includes("train")) return <Train className={className} />;
  if (
    key.includes("launch") ||
    key.includes("ship") ||
    key.includes("ferry")
  ) {
    return <Ship className={className} />;
  }
  if (
    key.includes("plane") ||
    key.includes("flight") ||
    key.includes("air")
  ) {
    return <Plane className={className} />;
  }
  return <Bus className={className} />;
}

function formatDeparture(value) {
  if (!value) return "Schedule TBA";
  const raw = typeof value === "object" && value?.$date ? value.$date : value;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw);
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function extractTicketsArray(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.tickets)) return payload.tickets;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.result)) return payload.result;
  return [];
}

function AuroraTicketItem({ ticket, index }) {
  const cardRef = useRef(null);
  const id = ticket._id || ticket.id;
  const perks = Array.isArray(ticket.perks)
    ? ticket.perks
    : ticket.perks
    ? String(ticket.perks)
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <motion.article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      initial={{ opacity: 0, y: 36, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -16, scale: 0.97 }}
      transition={{
        duration: 0.45,
        delay: Math.min((index % 6) * 0.06, 0.3),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -8 }}
      className="aurora-card group flex flex-col justify-between overflow-hidden"
    >
      <div>
        <div className="relative h-52 w-full overflow-hidden bg-slate-200 dark:bg-slate-900">
          <img
            src={ticket.image || ticket.photoURL || DEFAULT_TICKET_IMG}
            alt={ticket.title || "Ticket"}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05030d]/90 via-[#05030d]/25 to-transparent" />

          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/75 px-3 py-1 text-xs font-bold text-white backdrop-blur-md">
            <TransportIcon
              type={ticket.transportType}
              className="h-3.5 w-3.5 text-teal-300"
            />
            {ticket.transportType || "Bus"}
          </span>

          <span className="absolute top-3 right-3 rounded-full bg-gradient-to-r from-fuchsia-600 via-violet-600 to-teal-500 px-3.5 py-1 text-xs font-extrabold text-white shadow-[0_8px_22px_-6px_rgba(168,85,247,0.9)]">
            {formatUSD(ticket.price)}
          </span>

          <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between text-xs text-slate-200">
            <span className="inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 backdrop-blur-md">
              <Clock className="h-3 w-3 text-amber-300" />
              {formatDeparture(
                ticket.departureDateTime ||
                  ticket.departureDate ||
                  ticket.departureTime
              )}
            </span>
            <span className="rounded-full bg-black/50 px-2.5 py-1 font-semibold backdrop-blur-md">
              Qty: {Number(ticket.quantity ?? ticket.ticketQuantity ?? 0)}
            </span>
          </div>
        </div>

        <div className="relative z-10 space-y-3 p-5">
          <h2 className="line-clamp-1 text-lg font-extrabold tracking-tight text-slate-900 transition-colors group-hover:text-violet-700 dark:text-white dark:group-hover:text-fuchsia-300">
            {ticket.title || "Untitled Ticket"}
          </h2>

          <p className="flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
            <MapPin className="h-4 w-4 shrink-0 text-violet-600 dark:text-fuchsia-400" />
            <span className="truncate">
              {ticket.fromLocation || ticket.from || "Origin"} →{" "}
              {ticket.toLocation || ticket.to || "Destination"}
            </span>
          </p>

          {perks.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {perks.slice(0, 3).map((perk) => (
                <span
                  key={perk}
                  className="rounded-full border border-slate-900/10 bg-slate-900/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300"
                >
                  {perk}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="relative z-10 px-5 pb-5">
        <Link
          href={`/tickets/${id}`}
          className="premium-btn flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold"
        >
          <span>See details</span>
          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </motion.article>
  );
}

export default function AllTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [usedEndpoint, setUsedEndpoint] = useState("");

  const [fromQuery, setFromQuery] = useState("");
  const [toQuery, setToQuery] = useState("");
  const [transportType, setTransportType] = useState("all");
  const [sortOrder, setSortOrder] = useState("default");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadTickets() {
      setLoading(true);
      setError("");

      const endpoints = [
        `${API_BASE}/api/tickets?status=approved&page=1&limit=100`,
        `${API_BASE}/api/tickets?page=1&limit=100`,
        `${API_BASE}/api/tickets/latest`,
        `${API_BASE}/api/tickets`,
      ];

      try {
        let collected = [];
        let matchedUrl = "";

        for (const url of endpoints) {
          const res = await fetch(url, {
            cache: "no-store",
            signal: controller.signal,
          });
          if (!res.ok) continue;

          const payload = await res.json().catch(() => null);
          const list = extractTicketsArray(payload);

          if (list.length > 0) {
            collected = list;
            matchedUrl = url;
            break;
          }
          if (!matchedUrl) matchedUrl = url;
        }

        const approvedOnly = collected.filter((t) => {
          const statusVal = String(
            t?.verificationStatus ?? t?.status ?? "approved"
          ).toLowerCase();
          const isFraud = Boolean(t?.vendorFraud || t?.isVendorFraud);
          const statusOk = statusVal === "approved" || statusVal === "active";
          return statusOk && !isFraud;
        });

        if (active) {
          setTickets(approvedOnly);
          setUsedEndpoint(matchedUrl || `${API_BASE}/api/tickets`);
        }
      } catch (err) {
        if (err?.name === "AbortError") return;
        if (active) {
          setError(err?.message || "Failed to fetch tickets.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadTickets();
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const filteredTickets = useMemo(() => {
    const f = fromQuery.trim().toLowerCase();
    const t = toQuery.trim().toLowerCase();

    let result = tickets.filter((ticket) => {
      const fromLoc = String(
        ticket.fromLocation || ticket.from || ""
      ).toLowerCase();
      const toLoc = String(ticket.toLocation || ticket.to || "").toLowerCase();
      const type = String(
        ticket.transportType || ticket.type || ""
      ).toLowerCase();

      const matchFrom = !f || fromLoc.includes(f);
      const matchTo = !t || toLoc.includes(t);
      const matchType =
        transportType === "all" || type === transportType.toLowerCase();

      return matchFrom && matchTo && matchType;
    });

    if (sortOrder === "price_asc") {
      result = [...result].sort(
        (a, b) => Number(a.price || 0) - Number(b.price || 0)
      );
    } else if (sortOrder === "price_desc") {
      result = [...result].sort(
        (a, b) => Number(b.price || 0) - Number(a.price || 0)
      );
    }

    return result;
  }, [tickets, fromQuery, toQuery, transportType, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredTickets.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const paginatedTickets = useMemo(() => {
    const start = (currentPage - 1) * PER_PAGE;
    return filteredTickets.slice(start, start + PER_PAGE);
  }, [filteredTickets, currentPage]);

  function handleFilterChange(setter) {
    return (e) => {
      setter(e.target.value);
      setPage(1);
    };
  }

  const transportTabs = ["all", "Bus", "Train", "Launch", "Plane"];

  return (
    <MotionConfig reducedMotion="user">
      <section className="mx-auto max-w-7xl space-y-8 px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col justify-between gap-4 md:flex-row md:items-end"
        >
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/25 bg-violet-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.18em] text-violet-700 dark:border-fuchsia-400/30 dark:bg-fuchsia-500/10 dark:text-fuchsia-300">
              <Sparkles className="h-3.5 w-3.5 text-amber-500 dark:text-amber-300" />
              Verified Routes · USD
            </span>
            <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white sm:text-5xl">
              All <span className="text-gradient-aurora">Tickets</span>
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Admin-approved Bus, Train, Launch &amp; Flight tickets ready to
              book.
            </p>
          </div>
          <div className="aurora-card inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300">
            <SlidersHorizontal className="h-4 w-4 text-violet-600 dark:text-fuchsia-400" />
            <span>
              Showing{" "}
              <strong className="text-gradient-aurora font-black">
                {filteredTickets.length}
              </strong>{" "}
              tickets
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="aurora-card space-y-4 p-4 sm:p-5"
        >
          <div className="relative z-10 flex flex-wrap items-center gap-2">
            {transportTabs.map((tab) => {
              const active = transportType === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setTransportType(tab);
                    setPage(1);
                  }}
                  className={cn(
                    "relative rounded-full px-4 py-1.5 text-xs font-bold capitalize transition-colors",
                    active
                      ? "text-white"
                      : "border border-slate-900/10 bg-slate-900/[0.04] text-slate-700 hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:text-white"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="transport-filter-pill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-fuchsia-600 via-violet-600 to-teal-500 shadow-[0_8px_20px_-6px_rgba(168,85,247,0.8)]"
                    />
                  )}
                  <span className="relative z-10">
                    {tab === "all" ? "All Modes" : tab}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative z-10 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            <div className="relative">
              <MapPin className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-violet-500 dark:text-fuchsia-400" />
              <input
                type="text"
                value={fromQuery}
                onChange={handleFilterChange(setFromQuery)}
                placeholder="From (e.g. Dhaka)"
                className="w-full rounded-2xl border border-slate-900/15 bg-white/85 py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/25 dark:border-white/15 dark:bg-slate-950/75 dark:text-white dark:focus:border-fuchsia-400 dark:focus:ring-fuchsia-500/25"
              />
            </div>

            <div className="relative">
              <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-teal-500 dark:text-teal-400" />
              <input
                type="text"
                value={toQuery}
                onChange={handleFilterChange(setToQuery)}
                placeholder="To (e.g. Chattogram)"
                className="w-full rounded-2xl border border-slate-900/15 bg-white/85 py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/25 dark:border-white/15 dark:bg-slate-950/75 dark:text-white dark:focus:border-fuchsia-400 dark:focus:ring-fuchsia-500/25"
              />
            </div>

            <div className="relative sm:col-span-2 lg:col-span-1">
              <ArrowUpDown className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-amber-500 dark:text-amber-300" />
              <select
                value={sortOrder}
                onChange={handleFilterChange(setSortOrder)}
                className="w-full rounded-2xl border border-slate-900/15 bg-white/85 py-2.5 pr-4 pl-10 text-sm text-slate-900 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/25 dark:border-white/15 dark:bg-slate-950/75 dark:text-white dark:focus:border-fuchsia-400 dark:focus:ring-fuchsia-500/25"
              >
                <option value="default">Sort: Recommended</option>
                <option value="price_asc">Price: Low to High ($)</option>
                <option value="price_desc">Price: High to Low ($)</option>
              </select>
            </div>
          </div>
        </motion.div>

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-24 text-slate-500 dark:text-slate-400">
            <Loader2 className="h-8 w-8 animate-spin text-fuchsia-500" />
            <span className="text-sm font-semibold tracking-wide">
              Loading verified tickets...
            </span>
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-rose-500/35 bg-rose-500/10 p-6 text-center text-sm text-rose-600 dark:text-rose-300">
            {error}
          </div>
        ) : paginatedTickets.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="aurora-card space-y-3 p-12 text-center"
          >
            <p className="relative z-10 text-lg font-bold text-slate-900 dark:text-white">
              No approved tickets match your filter.
            </p>
            <p className="relative z-10 break-all text-xs text-slate-500 dark:text-slate-400">
              Checked: {usedEndpoint}
            </p>
            <button
              type="button"
              onClick={() => {
                setFromQuery("");
                setToQuery("");
                setTransportType("all");
                setSortOrder("default");
                setPage(1);
              }}
              className="premium-btn relative z-10 rounded-full px-6 py-2.5 text-sm font-bold"
            >
              Reset filters
            </button>
          </motion.div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${currentPage}-${transportType}-${sortOrder}-${fromQuery}-${toQuery}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {paginatedTickets.map((ticket, index) => (
                <AuroraTicketItem
                  key={ticket._id || ticket.id || `ticket-${index}`}
                  ticket={ticket}
                  index={index}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-4">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="aurora-card inline-flex items-center gap-1 rounded-2xl px-4 py-2 text-sm font-semibold text-slate-800 disabled:opacity-40 dark:text-slate-200"
            >
              <ChevronLeft className="h-4 w-4" /> Prev
            </button>
            <span className="rounded-full border border-slate-900/10 bg-white/80 px-4 py-1.5 text-sm font-bold text-slate-900 dark:border-white/10 dark:bg-white/[0.06] dark:text-white">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="aurora-card inline-flex items-center gap-1 rounded-2xl px-4 py-2 text-sm font-semibold text-slate-800 disabled:opacity-40 dark:text-slate-200"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </section>
    </MotionConfig>
  );
}