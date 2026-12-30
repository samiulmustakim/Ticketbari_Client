"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  Search,
  RefreshCw,
  Save,
  Megaphone,
  Check,
  Plus,
  X,
  ArrowRight,
  Layers,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const MAX_ADS = 6;
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function getStoredToken() {
  if (typeof window === "undefined") return "";
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("ticketbari_token") ||
    ""
  );
}

function readIsDarkTheme() {
  if (typeof document === "undefined") return true;
  const root = document.documentElement;
  if (root.classList.contains("dark")) return true;
  if (root.getAttribute("data-theme") === "dark") return true;
  const stored =
    typeof localStorage !== "undefined"
      ? localStorage.getItem("theme") || localStorage.getItem("ticketbari-theme")
      : null;
  if (stored === "dark") return true;
  if (stored === "light") return false;
  return true;
}

export default function AdvertiseTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [search, setSearch] = useState("");
  const [modeFilter, setModeFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [isDark, setIsDark] = useState(true);
  const containerRef = useRef(null);

  useEffect(() => {
    setIsDark(readIsDarkTheme());

    const root = document.documentElement;
    const observer = new MutationObserver(() => {
      setIsDark(readIsDarkTheme());
    });
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });

    const onStorage = () => setIsDark(readIsDarkTheme());
    window.addEventListener("storage", onStorage);

    return () => {
      observer.disconnect();
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const handleMouseMove = (e) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  const fetchTickets = async () => {
    setLoading(true);
    setNotice(null);

    try {
      const token = getStoredToken();
      const res = await fetch(`${API_BASE}/api/admin/tickets`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        credentials: "include",
        cache: "no-store",
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || `Failed to load tickets (${res.status})`);
      }

      const raw = Array.isArray(data) ? data : data.tickets || data.data || [];
      const approved = raw.filter(
        (t) =>
          String(t.verificationStatus || t.status || "").toLowerCase() ===
          "approved"
      );

      setTickets(approved);
      const featured = approved
        .filter((t) => Boolean(t.isAdvertised || t.advertised))
        .slice(0, MAX_ADS)
        .map((t) => t._id);
      setSelectedIds(featured);
    } catch (err) {
      setNotice({
        type: "error",
        text: err?.message || "Could not load tickets.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const toggleSlot = (id) => {
    setNotice(null);
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= MAX_ADS) {
        setNotice({
          type: "error",
          text: `You can feature up to ${MAX_ADS} tickets on the homepage.`,
        });
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setNotice(null);

    const payloadIds = selectedIds.slice(0, MAX_ADS);

    try {
      const token = getStoredToken();
      const res = await fetch(`${API_BASE}/api/admin/tickets/advertise`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify({ ticketIds: payloadIds }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data?.message || `Failed to save featured tickets (${res.status})`
        );
      }

      const savedIds = Array.isArray(data?.tickets)
        ? data.tickets.slice(0, MAX_ADS).map((t) => t._id)
        : Array.isArray(data?.ticketIds)
          ? data.ticketIds.slice(0, MAX_ADS)
          : payloadIds;

      setSelectedIds(savedIds);
      setTickets((prev) =>
        prev.map((t) => ({
          ...t,
          isAdvertised: savedIds.includes(t._id),
        }))
      );

      setNotice({
        type: "success",
        text: `Saved ${savedIds.length} of ${MAX_ADS} featured tickets.`,
      });
    } catch (err) {
      setNotice({
        type: "error",
        text: err?.message || "Could not save advertisement list.",
      });
    } finally {
      setSaving(false);
    }
  };

  const selectedTickets = useMemo(
    () =>
      selectedIds
        .map((id) => tickets.find((t) => t._id === id))
        .filter(Boolean),
    [selectedIds, tickets]
  );

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      const mode = String(t.transportType || t.type || "all").toLowerCase();
      const modeOk = modeFilter === "all" || mode === modeFilter;
      const fromText = t.fromLocation || t.from || "";
      const toText = t.toLocation || t.to || "";
      const textOk =
        !q ||
        String(t.title || "").toLowerCase().includes(q) ||
        String(fromText).toLowerCase().includes(q) ||
        String(toText).toLowerCase().includes(q) ||
        String(t.vendorName || t.vendorEmail || "").toLowerCase().includes(q);
      return modeOk && textOk;
    });
  }, [tickets, search, modeFilter]);

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={containerRef}
        onMouseMove={handleMouseMove}
        data-theme={isDark ? "dark" : "light"}
        className={cn(
          "relative min-h-[80vh] overflow-hidden rounded-3xl border p-4 transition-colors duration-200 sm:p-6",
          isDark
            ? "border-violet-500/25 bg-[#09051a] text-slate-100 shadow-[0_0_60px_rgba(124,58,237,0.14)]"
            : "border-violet-200/90 bg-[#f7f5ff] text-slate-900 shadow-sm"
        )}
      >
        <div
          className={cn(
            "pointer-events-none absolute -top-28 left-1/4 h-72 w-72 rounded-full blur-3xl",
            isDark ? "bg-fuchsia-600/20" : "bg-violet-400/20"
          )}
        />
        <div
          className={cn(
            "pointer-events-none absolute -bottom-28 right-1/5 h-72 w-72 rounded-full blur-3xl",
            isDark ? "bg-indigo-600/20" : "bg-fuchsia-300/20"
          )}
        />

        <header
          className={cn(
            "relative z-10 flex flex-col justify-between gap-4 border-b pb-5 md:flex-row md:items-end",
            isDark ? "border-white/10" : "border-violet-900/10"
          )}
        >
          <div>
            <div
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
                isDark
                  ? "border-fuchsia-400/30 bg-fuchsia-500/15 text-fuchsia-200"
                  : "border-violet-500/25 bg-violet-500/10 text-violet-700"
              )}
            >
              <Megaphone className="h-3.5 w-3.5" />
              Homepage Spotlight
            </div>
            <h1
              className={cn(
                "mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl",
                isDark ? "text-white" : "text-slate-950"
              )}
            >
              Advertise{" "}
              <span className="bg-gradient-to-r from-fuchsia-500 via-violet-500 to-indigo-400 bg-clip-text text-transparent">
                Tickets
              </span>
            </h1>
            <p
              className={cn(
                "mt-1 text-sm",
                isDark ? "text-slate-400" : "text-slate-600"
              )}
            >
              Select up to {MAX_ADS} approved tickets to display in the landing
              page showcase.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={fetchTickets}
              disabled={loading || saving}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition disabled:opacity-50",
                isDark
                  ? "border-white/15 bg-[#120b29] text-slate-100 hover:border-fuchsia-400/40 hover:bg-[#191038]"
                  : "border-violet-900/15 bg-white text-slate-800 hover:bg-violet-50"
              )}
            >
              <RefreshCw
                className={cn(
                  "h-3.5 w-3.5",
                  isDark ? "text-fuchsia-300" : "text-violet-600",
                  loading && "animate-spin"
                )}
              />
              Refresh
            </button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={handleSave}
              disabled={saving || loading}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-600 via-violet-600 to-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-violet-600/30 transition hover:brightness-110 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {saving
                ? "Saving..."
                : `Save Changes (${selectedIds.length}/${MAX_ADS})`}
            </motion.button>
          </div>
        </header>

        <AnimatePresence>
          {notice && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className={cn(
                "relative z-10 mt-4 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold",
                notice.type === "error"
                  ? isDark
                    ? "border-rose-500/40 bg-rose-950/85 text-rose-200"
                    : "border-rose-300 bg-rose-50 text-rose-700"
                  : isDark
                    ? "border-emerald-500/40 bg-emerald-950/85 text-emerald-200"
                    : "border-emerald-300 bg-emerald-50 text-emerald-800"
              )}
            >
              {notice.type === "error" ? (
                <AlertCircle className="h-4 w-4 shrink-0" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              )}
              <span>{notice.text}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative z-10 mt-6 grid gap-6 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <div
              className={cn(
                "aurora-card sticky top-6 rounded-2xl border p-4",
                isDark
                  ? "border-violet-500/20 bg-[#100926]/95"
                  : "border-violet-900/10 bg-white/95 shadow-sm"
              )}
            >
              <div
                className={cn(
                  "flex items-center justify-between border-b pb-3",
                  isDark ? "border-white/10" : "border-violet-900/10"
                )}
              >
                <span
                  className={cn(
                    "inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase",
                    isDark ? "text-slate-200" : "text-slate-800"
                  )}
                >
                  <Layers
                    className={cn(
                      "h-4 w-4",
                      isDark ? "text-fuchsia-400" : "text-violet-600"
                    )}
                  />
                  Featured Slots
                </span>
                <span
                  className={cn(
                    "rounded-md px-2 py-0.5 font-mono text-xs font-bold",
                    isDark
                      ? "bg-white/10 text-fuchsia-200"
                      : "bg-violet-100 text-violet-800"
                  )}
                >
                  {selectedIds.length}/{MAX_ADS}
                </span>
              </div>

              <div className="mt-3 space-y-2">
                {Array.from({ length: MAX_ADS }).map((_, i) => {
                  const item = selectedTickets[i];
                  if (!item) {
                    return (
                      <div
                        key={`slot-${i}`}
                        className={cn(
                          "flex items-center justify-between rounded-xl border border-dashed px-3.5 py-2.5 text-xs",
                          isDark
                            ? "border-white/10 bg-[#0b061b]/70 text-slate-500"
                            : "border-violet-900/15 bg-violet-50/50 text-slate-400"
                        )}
                      >
                        <span>Slot {i + 1} · Available</span>
                        <span className="text-[11px] font-medium">Empty</span>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={item._id}
                      className={cn(
                        "flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5",
                        isDark
                          ? "border-fuchsia-400/35 bg-fuchsia-500/10"
                          : "border-violet-500/25 bg-violet-500/[0.07]"
                      )}
                    >
                      <div className="min-w-0">
                        <p
                          className={cn(
                            "truncate text-xs font-bold",
                            isDark ? "text-white" : "text-slate-900"
                          )}
                        >
                          <span
                            className={cn(
                              "mr-1.5",
                              isDark ? "text-fuchsia-300" : "text-violet-600"
                            )}
                          >
                            {i + 1}.
                          </span>
                          {item.title || "Untitled Ticket"}
                        </p>
                        <p
                          className={cn(
                            "truncate text-[11px]",
                            isDark ? "text-slate-400" : "text-slate-500"
                          )}
                        >
                          {item.fromLocation || item.from} →{" "}
                          {item.toLocation || item.to}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSlot(item._id)}
                        aria-label="Remove ticket"
                        className={cn(
                          "rounded-lg p-1 transition",
                          isDark
                            ? "text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                            : "text-slate-500 hover:bg-rose-500/10 hover:text-rose-600"
                        )}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>

          <div className="space-y-4 lg:col-span-8">
            <div
              className={cn(
                "aurora-card flex flex-col gap-3 rounded-2xl border p-3.5 sm:flex-row sm:items-center",
                isDark
                  ? "border-violet-500/20 bg-[#100926]/95"
                  : "border-violet-900/10 bg-white/95 shadow-sm"
              )}
            >
              <div className="relative flex-1">
                <Search
                  className={cn(
                    "pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2",
                    isDark ? "text-fuchsia-300/80" : "text-violet-500"
                  )}
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by title, route, or vendor..."
                  className={cn(
                    "w-full rounded-xl border py-2 pr-3 pl-9 text-sm focus:outline-none",
                    isDark
                      ? "border-white/15 bg-[#09051a] text-white placeholder:text-slate-500 focus:border-fuchsia-400"
                      : "border-violet-900/15 bg-violet-50/50 text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:bg-white"
                  )}
                />
              </div>

              <div className="flex flex-wrap gap-1">
                {["all", "bus", "train", "launch", "flight"].map((mode) => {
                  const active = modeFilter === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setModeFilter(mode)}
                      className={cn(
                        "rounded-lg px-3 py-1.5 text-xs font-bold capitalize transition",
                        active
                          ? "bg-gradient-to-r from-fuchsia-600 to-violet-600 text-white shadow-sm"
                          : isDark
                            ? "text-slate-300 hover:bg-white/10 hover:text-white"
                            : "text-slate-600 hover:bg-violet-100/80 hover:text-slate-950"
                      )}
                    >
                      {mode}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className={cn(
                "aurora-card overflow-hidden rounded-2xl border",
                isDark
                  ? "border-violet-500/20 bg-[#100926]/95"
                  : "border-violet-900/10 bg-white/95 shadow-sm"
              )}
            >
              {loading ? (
                <div
                  className={cn(
                    "py-16 text-center text-sm",
                    isDark ? "text-slate-400" : "text-slate-500"
                  )}
                >
                  Loading approved tickets...
                </div>
              ) : filteredTickets.length === 0 ? (
                <div
                  className={cn(
                    "py-16 text-center text-sm",
                    isDark ? "text-slate-400" : "text-slate-500"
                  )}
                >
                  No approved tickets match your filter.
                </div>
              ) : (
                <div
                  className={cn(
                    "divide-y",
                    isDark ? "divide-white/10" : "divide-violet-900/10"
                  )}
                >
                  {filteredTickets.map((ticket) => {
                    const selected = selectedIds.includes(ticket._id);
                    const full = !selected && selectedIds.length >= MAX_ADS;

                    return (
                      <div
                        key={ticket._id}
                        className={cn(
                          "flex flex-col justify-between gap-3 px-4 py-3.5 transition sm:flex-row sm:items-center",
                          selected &&
                            (isDark
                              ? "bg-fuchsia-500/[0.08]"
                              : "bg-violet-500/[0.06]")
                        )}
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={cn(
                                "rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase",
                                isDark
                                  ? "bg-white/10 text-fuchsia-200"
                                  : "bg-violet-100 text-violet-700"
                              )}
                            >
                              {ticket.transportType || ticket.type || "ticket"}
                            </span>
                            <span
                              className={cn(
                                "text-sm font-bold",
                                isDark ? "text-white" : "text-slate-950"
                              )}
                            >
                              {ticket.title || "Untitled Ticket"}
                            </span>
                          </div>
                          <div
                            className={cn(
                              "flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs",
                              isDark ? "text-slate-400" : "text-slate-500"
                            )}
                          >
                            <span className="inline-flex items-center gap-1">
                              {ticket.fromLocation || ticket.from || "Origin"}
                              <ArrowRight className="h-3 w-3" />
                              {ticket.toLocation || ticket.to || "Destination"}
                            </span>
                            <span>·</span>
                            <span>
                              {ticket.vendorName ||
                                ticket.vendorEmail ||
                                "Verified Vendor"}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 sm:justify-end">
                          <span
                            className={cn(
                              "text-sm font-extrabold tabular-nums",
                              isDark ? "text-white" : "text-slate-900"
                            )}
                          >
                            ${ticket.fare ?? ticket.price ?? 0}
                          </span>

                          <button
                            type="button"
                            disabled={full || saving}
                            onClick={() => toggleSlot(ticket._id)}
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40",
                              selected
                                ? "bg-gradient-to-r from-fuchsia-600 to-violet-600 text-white shadow-sm"
                                : isDark
                                  ? "border border-white/15 bg-[#170e36] text-slate-100 hover:border-fuchsia-400/50 hover:bg-[#21144d]"
                                  : "border border-violet-900/15 bg-white text-slate-800 hover:bg-violet-50"
                            )}
                          >
                            {selected ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                Featured
                              </>
                            ) : (
                              <>
                                <Plus className="h-3.5 w-3.5" />
                                Feature
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}