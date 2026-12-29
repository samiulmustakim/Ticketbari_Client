"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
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
} from "lucide-react";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");
const DEFAULT_TICKET_IMG = "https://i.ibb.co/4pDNDk1/avatar.png";
const PER_PAGE = 6;

function TransportIcon({ type }) {
  const key = String(type || "").toLowerCase();
  if (key.includes("train")) return <Train className="w-4 h-4" />;
  if (key.includes("launch") || key.includes("ship") || key.includes("ferry")) {
    return <Ship className="w-4 h-4" />;
  }
  if (key.includes("plane") || key.includes("flight") || key.includes("air")) {
    return <Plane className="w-4 h-4" />;
  }
  return <Bus className="w-4 h-4" />;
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
          const res = await fetch(url, { cache: "no-store" });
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
          setTickets(approvedOnly.length > 0 ? approvedOnly : collected);
          setUsedEndpoint(matchedUrl || `${API_BASE}/api/tickets`);
        }
      } catch (err) {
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
    };
  }, []);

  const filteredTickets = useMemo(() => {
    const f = fromQuery.trim().toLowerCase();
    const t = toQuery.trim().toLowerCase();

    let result = tickets.filter((ticket) => {
      const fromLoc = String(ticket.fromLocation || ticket.from || "").toLowerCase();
      const toLoc = String(ticket.toLocation || ticket.to || "").toLowerCase();
      const type = String(ticket.transportType || ticket.type || "").toLowerCase();

      const matchFrom = !f || fromLoc.includes(f);
      const matchTo = !t || toLoc.includes(t);
      const matchType =
        transportType === "all" || type === transportType.toLowerCase();

      return matchFrom && matchTo && matchType;
    });

    if (sortOrder === "price_asc") {
      result = [...result].sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    } else if (sortOrder === "price_desc") {
      result = [...result].sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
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

  return (
    <section className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-600 bg-teal-500/15 px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" /> Verified Routes
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight">All Tickets</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Admin-approved Bus, Train, Launch &amp; Flight tickets ready to book.
          </p>
        </div>
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
          Showing <span className="font-bold text-teal-600">{filteredTickets.length}</span> tickets
        </p>
      </div>

      {/* Search, Filter & Sort Controls */}
      <div className="glass-panel rounded-3xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="relative">
          <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={fromQuery}
            onChange={handleFilterChange(setFromQuery)}
            placeholder="From (e.g. Dhaka)"
            className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={toQuery}
            onChange={handleFilterChange(setToQuery)}
            placeholder="To (e.g. Chattogram)"
            className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <select
          value={transportType}
          onChange={handleFilterChange(setTransportType)}
          className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
        >
          <option value="all">All Transport Types</option>
          <option value="Bus">Bus</option>
          <option value="Train">Train</option>
          <option value="Launch">Launch</option>
          <option value="Plane">Plane</option>
        </select>

        <div className="relative">
          <ArrowUpDown className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <select
            value={sortOrder}
            onChange={handleFilterChange(setSortOrder)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="default">Sort: Recommended</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Loading / Error / Cards */}
      {loading ? (
        <div className="flex items-center justify-center py-20 gap-2 text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
          <span className="text-sm font-medium">Loading tickets...</span>
        </div>
      ) : error ? (
        <div className="p-6 rounded-3xl bg-rose-500/10 border border-rose-500/30 text-rose-600 text-sm text-center">
          {error}
        </div>
      ) : paginatedTickets.length === 0 ? (
        <div className="p-10 rounded-3xl glass-panel text-center space-y-2">
          <p className="font-semibold">No approved tickets match your filter.</p>
          <p className="text-xs text-slate-400 break-all">Checked: {usedEndpoint}</p>
          <button
            type="button"
            onClick={() => {
              setFromQuery("");
              setToQuery("");
              setTransportType("all");
              setSortOrder("default");
              setPage(1);
            }}
            className="text-sm text-teal-600 font-semibold hover:underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedTickets.map((ticket) => {
            const id = ticket._id || ticket.id;
            const perks = Array.isArray(ticket.perks)
              ? ticket.perks
              : ticket.perks
              ? String(ticket.perks).split(",").map((p) => p.trim())
              : [];

            return (
              <article
                key={id}
                className="glass-panel rounded-3xl overflow-hidden border border-white/10 flex flex-col justify-between shadow-lg"
              >
                <div>
                  <img
                    src={ticket.image || ticket.photoURL || DEFAULT_TICKET_IMG}
                    alt={ticket.title || "Ticket"}
                    referrerPolicy="no-referrer"
                    className="w-full h-48 object-cover"
                  />

                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-teal-500/15 text-teal-600">
                        <TransportIcon type={ticket.transportType} />
                        {ticket.transportType || "Bus"}
                      </span>
                      <span className="text-lg font-extrabold text-teal-600">
                        ৳{Number(ticket.price || 0)}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold line-clamp-1">
                      {ticket.title || "Untitled Ticket"}
                    </h2>

                    <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                      {ticket.fromLocation || ticket.from || "Origin"} →{" "}
                      {ticket.toLocation || ticket.to || "Destination"}
                    </p>

                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {formatDeparture(
                          ticket.departureDateTime || ticket.departureDate || ticket.departureTime
                        )}
                      </span>
                      <span>Qty: {Number(ticket.quantity ?? ticket.ticketQuantity ?? 0)}</span>
                    </div>

                    {perks.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {perks.slice(0, 3).map((perk) => (
                          <span
                            key={perk}
                            className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                          >
                            {perk}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <Link
                    href={`/tickets/${id}`}
                    className="premium-btn block w-full text-center py-2.5 rounded-2xl text-sm font-bold"
                  >
                    See details
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-2xl border border-slate-300 dark:border-slate-700 text-sm font-semibold disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" /> Prev
          </button>
          <span className="text-sm font-semibold">
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-2xl border border-slate-300 dark:border-slate-700 text-sm font-semibold disabled:opacity-40"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </section>
  );
}