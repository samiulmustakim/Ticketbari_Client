"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import api from "@/lib/api";
import { cn } from "@/lib/utils";

function StatusBadge({ status }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 rounded-full border px-2.5 py-1 text-xs font-bold capitalize",
        status === "accepted" &&
          "border-sky-500/35 bg-sky-500/15 text-sky-700 dark:text-sky-300",
        status === "rejected" &&
          "border-rose-500/35 bg-rose-500/15 text-rose-600 dark:text-rose-300",
        status === "paid" &&
          "border-emerald-500/35 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
        (!status || status === "pending") &&
          "border-amber-500/35 bg-amber-500/15 text-amber-700 dark:text-amber-300"
      )}
    >
      {status || "pending"}
    </span>
  );
}

export default function VendorBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const tableRef = useRef(null);

  const handleMouseMove = (e) => {
    const el = tableRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  const loadBookings = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/api/bookings/vendor/requests");
      setBookings(data.bookings || []);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to load bookings"
      );
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const updateStatus = async (id, status) => {
    setBusyId(id);
    setError("");
    try {
      await api.patch(`/api/bookings/${id}/status`, { status });
      await loadBookings();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to update status");
    } finally {
      setBusyId("");
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="w-full max-w-full space-y-5 overflow-x-clip sm:space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="min-w-0"
        >
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-violet-600 dark:text-fuchsia-300">
            Vendor Queue
          </p>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white md:text-3xl">
            <span className="text-gradient-aurora">Bookings</span>
          </h1>
        </motion.div>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 text-sm font-semibold text-rose-600 dark:text-rose-300"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Cards (< md) */}
        <div className="space-y-3 md:hidden">
          {loading ? (
            <div className="aurora-card flex justify-center rounded-2xl bg-white/95 py-12 dark:bg-slate-950/80">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-fuchsia-500 border-t-transparent" />
            </div>
          ) : bookings.length === 0 ? (
            <div className="aurora-card rounded-2xl bg-white/95 p-8 text-center text-sm text-slate-600 dark:bg-slate-950/80 dark:text-slate-400">
              No bookings yet.
            </div>
          ) : (
            bookings.map((b) => {
              const isBusy = busyId === b._id;
              const isPending = b.status === "pending";

              return (
                <div
                  key={b._id}
                  className="aurora-card space-y-3 rounded-2xl bg-white/95 p-4 dark:bg-slate-950/80"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-bold text-slate-900 dark:text-white">
                        {b.userName}
                      </p>
                      <p className="truncate text-xs text-slate-600 dark:text-slate-400">
                        {b.userEmail}
                      </p>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>

                  <div className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                    <p className="truncate font-medium text-slate-800 dark:text-slate-200">
                      {b.ticketTitle}
                    </p>
                    <div className="flex items-center justify-between pt-0.5">
                      <span>Qty: {b.bookingQuantity}</span>
                      <span className="text-sm font-extrabold text-violet-700 dark:text-fuchsia-300">
                        ${b.totalPrice}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      disabled={!isPending || isBusy}
                      onClick={() => updateStatus(b._id, "accepted")}
                      className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white shadow-[0_8px_20px_-8px_rgba(16,185,129,0.7)] transition hover:bg-emerald-500 disabled:opacity-40"
                    >
                      {isBusy ? "Saving..." : "Accept"}
                    </button>
                    <button
                      type="button"
                      disabled={!isPending || isBusy}
                      onClick={() => updateStatus(b._id, "rejected")}
                      className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white shadow-[0_8px_20px_-8px_rgba(225,29,72,0.7)] transition hover:bg-rose-500 disabled:opacity-40"
                    >
                      {isBusy ? "Saving..." : "Reject"}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table (>= md) */}
        <div
          ref={tableRef}
          onMouseMove={handleMouseMove}
          className="aurora-card hidden overflow-x-auto bg-white/95 md:block dark:bg-slate-950/80"
        >
          {loading ? (
            <div className="flex justify-center py-14">
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-fuchsia-500 border-t-transparent" />
            </div>
          ) : bookings.length === 0 ? (
            <div className="relative z-10 p-10 text-center text-slate-600 dark:text-slate-400">
              No bookings yet.
            </div>
          ) : (
            <table className="relative z-10 w-full text-left text-sm">
              <thead className="border-b border-slate-900/10 bg-slate-100/70 text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                <tr>
                  <th className="px-5 py-4">User</th>
                  <th className="px-5 py-4">Ticket</th>
                  <th className="px-5 py-4">Qty</th>
                  <th className="px-5 py-4">Total</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/10 dark:divide-white/10">
                {bookings.map((b) => {
                  const isBusy = busyId === b._id;
                  const isPending = b.status === "pending";

                  return (
                    <tr
                      key={b._id}
                      className="transition-colors hover:bg-violet-500/[0.05] dark:hover:bg-fuchsia-500/[0.06]"
                    >
                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-900 dark:text-white">
                          {b.userName}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {b.userEmail}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-slate-800 dark:text-slate-200">
                        {b.ticketTitle}
                      </td>
                      <td className="px-5 py-4 text-slate-700 dark:text-slate-300">
                        {b.bookingQuantity}
                      </td>
                      <td className="px-5 py-4 font-extrabold text-violet-700 dark:text-fuchsia-300">
                        ${b.totalPrice}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={b.status} />
                      </td>
                      <td className="space-x-2 whitespace-nowrap px-5 py-4 text-right">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          disabled={!isPending || isBusy}
                          onClick={() => updateStatus(b._id, "accepted")}
                          className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-[0_8px_20px_-8px_rgba(16,185,129,0.7)] transition hover:bg-emerald-500 disabled:opacity-40"
                        >
                          Accept
                        </motion.button>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          disabled={!isPending || isBusy}
                          onClick={() => updateStatus(b._id, "rejected")}
                          className="rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-[0_8px_20px_-8px_rgba(225,29,72,0.7)] transition hover:bg-rose-500 disabled:opacity-40"
                        >
                          Reject
                        </motion.button>
                      </td>
                    </tr>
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