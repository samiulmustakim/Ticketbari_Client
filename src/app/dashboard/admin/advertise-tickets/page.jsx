"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { Megaphone, Sparkles } from "lucide-react";
import api from "@/lib/api";
import DashboardShell from "@/components/DashboardShell";
import { cn } from "@/lib/utils";

export default function AdvertiseTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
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
      const approved = (data.tickets || []).filter(
        (t) => t.verificationStatus === "approved"
      );
      setTickets(approved);
    } catch (err) {
      setBanner({
        type: "error",
        text: err?.response?.data?.message || "Failed to load approved tickets.",
      });
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const advertisedCount = tickets.filter((t) => t.isAdvertised).length;

  const toggleAdvertise = async (ticket) => {
    setBusyId(ticket._id);
    setBanner({ type: "", text: "" });
    try {
      await api.patch(`/api/admin/tickets/${ticket._id}/advertise`, {
        isAdvertised: !ticket.isAdvertised,
      });
      setBanner({
        type: "success",
        text: !ticket.isAdvertised
          ? "Added to homepage Advertisement slots."
          : "Removed from homepage Advertisement slots.",
      });
      await loadTickets();
    } catch (err) {
      setBanner({
        type: "error",
        text: err?.response?.data?.message || "Failed to toggle advertisement.",
      });
    } finally {
      setBusyId("");
    }
  };

  return (
    <DashboardShell requiredRole="admin">
      <MotionConfig reducedMotion="user">
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
          >
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-amber-500 dark:text-amber-300">
                Homepage Spotlight
              </p>
              <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white md:text-3xl">
                Advertise <span className="text-gradient-aurora">Tickets</span>
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Curate up to 6 approved tickets for the landing page showcase.
              </p>
            </div>

            <div className="aurora-card flex items-center gap-3 rounded-2xl px-4 py-2.5">
              <Megaphone className="relative z-10 h-4 w-4 text-fuchsia-600 dark:text-fuchsia-300" />
              <span className="relative z-10 text-sm font-extrabold text-slate-900 dark:text-white">
                Slots Used: {advertisedCount} / 6
              </span>
            </div>
          </motion.div>

          <div className="grid grid-cols-6 gap-2">
            {Array.from({ length: 6 }).map((_, idx) => (
              <motion.div
                key={idx}
                initial={{ scaleX: 0.6, opacity: 0.5 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ delay: idx * 0.05 }}
                className={cn(
                  "h-2.5 rounded-full transition-all duration-300",
                  idx < advertisedCount
                    ? "bg-gradient-to-r from-fuchsia-500 via-violet-500 to-teal-400 shadow-[0_0_16px_rgba(168,85,247,0.65)]"
                    : "bg-slate-200 dark:bg-slate-800/90"
                )}
              />
            ))}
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
            className="aurora-card overflow-x-auto"
          >
            {loading ? (
              <div className="flex justify-center py-16">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-fuchsia-500 border-t-transparent" />
              </div>
            ) : tickets.length === 0 ? (
              <div className="relative z-10 p-12 text-center text-slate-500 dark:text-slate-400">
                No approved tickets available to advertise yet.
              </div>
            ) : (
              <table className="relative z-10 w-full text-left text-sm">
                <thead className="border-b border-slate-900/10 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-4">Ticket</th>
                    <th className="px-5 py-4">Route</th>
                    <th className="px-5 py-4">Fare</th>
                    <th className="px-5 py-4 text-right">Spotlight</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/10 dark:divide-white/10">
                  {tickets.map((t, idx) => {
                    const limitReached = !t.isAdvertised && advertisedCount >= 6;
                    return (
                      <motion.tr
                        key={t._id}
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.25) }}
                        className="transition-colors hover:bg-violet-500/[0.05] dark:hover:bg-fuchsia-500/[0.06]"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={t.image || "https://i.ibb.co/4pDNDk1/avatar.png"}
                              alt={t.title}
                              className="h-11 w-11 rounded-2xl border border-slate-900/10 object-cover dark:border-white/15"
                            />
                            <div>
                              <p className="font-bold text-slate-900 dark:text-white">
                                {t.title}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {t.transportType}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-slate-700 dark:text-slate-300">
                          {t.fromLocation} → {t.toLocation}
                        </td>
                        <td className="px-5 py-4 font-extrabold text-violet-700 dark:text-fuchsia-300">
                          ${t.price}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            disabled={busyId === t._id || limitReached}
                            onClick={() => toggleAdvertise(t)}
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition disabled:opacity-40",
                              t.isAdvertised
                                ? "bg-amber-400 text-slate-950 shadow-[0_0_20px_-6px_rgba(251,191,36,0.8)] hover:bg-amber-300"
                                : "premium-btn"
                            )}
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>
                              {t.isAdvertised ? "Unadvertise" : "Advertise"}
                            </span>
                          </motion.button>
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
    </DashboardShell>
  );
}