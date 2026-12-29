"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { Check, XCircle, Search, MapPin, Ticket } from "lucide-react";
import api from "@/lib/api";
import { cn } from "@/lib/utils";

const STATUS_STYLE = {
  pending:
    "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35",
  approved:
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35",
  rejected:
    "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35",
};

export default function ManageTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [busyId, setBusyId] = useState("");
  const [banner, setBanner] = useState({ type: "", text: "" });
  const tableRef = useRef(null);

  const handleMouseMove = (e) => {
    const el = tableRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  const loadTickets = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/api/admin/tickets");
      setTickets(data.tickets || []);
    } catch (err) {
      setBanner({
        type: "error",
        text: err?.response?.data?.message || "Failed to load tickets.",
      });
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleVerify = async (id, status) => {
    setBusyId(id);
    setBanner({ type: "", text: "" });
    try {
      await api.patch(`/api/admin/tickets/${id}/verify`, { status });
      setBanner({ type: "success", text: `Ticket marked as ${status}.` });
      await loadTickets();
    } catch (err) {
      setBanner({
        type: "error",
        text: err?.response?.data?.message || "Verification failed.",
      });
    } finally {
      setBusyId("");
    }
  };

  const counts = useMemo(() => {
    return {
      total: tickets.length,
      pending: tickets.filter((t) => t.verificationStatus === "pending").length,
      approved: tickets.filter((t) => t.verificationStatus === "approved")
        .length,
      rejected: tickets.filter((t) => t.verificationStatus === "rejected")
        .length,
    };
  }, [tickets]);

  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      const matchesFilter = filter === "all" || t.verificationStatus === filter;
      const hay =
        `${t.title} ${t.vendorName} ${t.vendorEmail} ${t.fromLocation} ${t.toLocation}`.toLowerCase();
      return matchesFilter && hay.includes(query.trim().toLowerCase());
    });
  }, [tickets, filter, query]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-w-0 w-full max-w-full space-y-6 overflow-x-clip">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end"
        >
          <div className="min-w-0">
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-violet-600 dark:text-fuchsia-300">
              Moderation Queue
            </p>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white md:text-3xl">
              Manage <span className="text-gradient-aurora">Tickets</span>
            </h1>
          </div>

          <div className="grid shrink-0 grid-cols-3 gap-2 text-center">
            <div className="aurora-card rounded-2xl px-3.5 py-2">
              <p className="relative z-10 text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                Pending
              </p>
              <p className="relative z-10 text-lg font-black text-amber-500 dark:text-amber-300">
                {counts.pending}
              </p>
            </div>
            <div className="aurora-card rounded-2xl px-3.5 py-2">
              <p className="relative z-10 text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                Approved
              </p>
              <p className="relative z-10 text-lg font-black text-emerald-500 dark:text-emerald-400">
                {counts.approved}
              </p>
            </div>
            <div className="aurora-card rounded-2xl px-3.5 py-2">
              <p className="relative z-10 text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                Rejected
              </p>
              <p className="relative z-10 text-lg font-black text-rose-500 dark:text-rose-400">
                {counts.rejected}
              </p>
            </div>
          </div>
        </motion.div>

        <div className="aurora-card flex flex-col items-stretch justify-between gap-3 p-4 lg:flex-row lg:items-center">
          <div className="relative z-10 min-w-0 flex-1">
            <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-violet-500 dark:text-fuchsia-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, vendor, or route..."
              className="w-full rounded-2xl border border-slate-900/15 bg-white/85 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/25 dark:border-white/15 dark:bg-slate-950/75 dark:text-white dark:focus:border-fuchsia-400"
            />
          </div>

          <div className="relative z-10 flex flex-wrap gap-1.5">
            {["all", "pending", "approved", "rejected"].map((tab) => {
              const active = filter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={cn(
                    "relative rounded-xl px-3 py-2 text-xs font-bold capitalize transition-colors",
                    active
                      ? "text-white"
                      : "bg-slate-900/[0.05] text-slate-700 hover:text-slate-950 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:text-white"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-tickets-filter-pill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-fuchsia-600 via-violet-600 to-indigo-600"
                    />
                  )}
                  <span className="relative z-10">{tab}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence>
          {banner.text && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className={cn(
                "rounded-2xl border px-4 py-3 text-sm font-semibold",
                banner.type === "error"
                  ? "border-rose-500/35 bg-rose-500/10 text-rose-600 dark:text-rose-300"
                  : "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              )}
            >
              {banner.text}
            </motion.div>
          )}
        </AnimatePresence>

        <div
          ref={tableRef}
          onMouseMove={handleMouseMove}
          className="aurora-card w-full overflow-x-auto"
        >
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-fuchsia-500 border-t-transparent" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="relative z-10 flex flex-col items-center gap-2 p-12 text-center text-slate-500 dark:text-slate-400">
              <Ticket className="h-7 w-7 text-slate-400" />
              <span>No tickets match your current filter.</span>
            </div>
          ) : (
            <table className="relative z-10 w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-slate-900/10 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3.5">Ticket &amp; Route</th>
                  <th className="px-4 py-3.5">Vendor</th>
                  <th className="px-4 py-3.5">Fare</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/10 dark:divide-white/10">
                {filtered.map((t, idx) => {
                  const isBusy = busyId === t._id;
                  return (
                    <motion.tr
                      key={t._id}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.12 }}
                      transition={{
                        duration: 0.3,
                        delay: Math.min(idx * 0.03, 0.2),
                      }}
                      className="transition-colors hover:bg-violet-500/[0.05] dark:hover:bg-fuchsia-500/[0.06]"
                    >
                      <td className="max-w-[240px] px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={t.image || "https://i.ibb.co/4pDNDk1/avatar.png"}
                            alt={t.title}
                            className="h-11 w-11 shrink-0 rounded-xl border border-slate-900/10 object-cover dark:border-white/15"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-bold text-slate-900 dark:text-white">
                              {t.title}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-500 dark:text-slate-400">
                              <MapPin className="h-3 w-3 shrink-0 text-violet-600 dark:text-fuchsia-400" />
                              <span className="truncate">
                                {t.fromLocation} → {t.toLocation} •{" "}
                                {t.transportType}
                              </span>
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="max-w-[180px] px-4 py-3.5">
                        <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {t.vendorName}
                        </p>
                        <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {t.vendorEmail}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <p className="font-extrabold text-violet-700 dark:text-fuchsia-300">
                          ${t.price}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {t.quantity} left
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={cn(
                            "inline-flex rounded-full border px-2.5 py-1 text-[11px] font-bold capitalize",
                            STATUS_STYLE[t.verificationStatus] || ""
                          )}
                        >
                          {t.verificationStatus}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            disabled={
                              isBusy || t.verificationStatus === "approved"
                            }
                            onClick={() => handleVerify(t._id, "approved")}
                            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-500 disabled:opacity-40"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Approve</span>
                          </motion.button>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            disabled={
                              isBusy || t.verificationStatus === "rejected"
                            }
                            onClick={() => handleVerify(t._id, "rejected")}
                            className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-rose-500 disabled:opacity-40"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Reject</span>
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </MotionConfig>
  );
}