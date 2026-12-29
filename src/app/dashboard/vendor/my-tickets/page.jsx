"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { Trash2, Pencil, X } from "lucide-react";
import api from "@/lib/api";
import DashboardShell from "@/components/DashboardShell";
import { cn } from "@/lib/utils";

const BADGE = {
  pending:
    "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35",
  approved:
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35",
  rejected:
    "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35",
};

function VendorTicketCard({ ticket, index, onEdit, onDelete }) {
  const cardRef = useRef(null);
  const rejected = ticket.verificationStatus === "rejected";

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3) }}
      whileHover={{ y: -4 }}
      className="aurora-card flex flex-col overflow-hidden"
    >
      <img
        src={ticket.image || "https://i.ibb.co/4pDNDk1/avatar.png"}
        alt={ticket.title}
        className="h-40 w-full object-cover"
      />
      <div className="relative z-10 flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className={cn(
                "rounded-full border px-3 py-0.5 text-xs font-bold capitalize",
                BADGE[ticket.verificationStatus] || ""
              )}
            >
              {ticket.verificationStatus}
            </span>
            <span className="text-xs font-bold text-violet-600 dark:text-fuchsia-300">
              {ticket.isAdvertised ? "Advertised" : "Not Advertised"}
            </span>
          </div>
          <h3 className="line-clamp-1 text-lg font-bold text-slate-900 dark:text-white">
            {ticket.title}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {ticket.fromLocation} → {ticket.toLocation} • ${ticket.price} • Qty:{" "}
            {ticket.quantity}
          </p>
        </div>

        <div className="flex gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            disabled={rejected}
            onClick={() => onEdit({ ...ticket })}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-900/15 bg-white/80 py-2 text-sm font-bold text-slate-800 transition hover:border-violet-500/50 disabled:opacity-40 dark:border-white/15 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:border-fuchsia-400/60"
          >
            <Pencil className="h-4 w-4" />
            <span>Update</span>
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            disabled={rejected}
            onClick={() => onDelete(ticket._id)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 py-2 text-sm font-bold text-rose-600 transition hover:bg-rose-500/20 disabled:opacity-40 dark:text-rose-300"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete</span>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

export default function VendorMyTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/api/tickets/vendor/mine");
      setTickets(data.tickets || []);
    } catch {
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/tickets/${id}`);
      loadTickets();
    } catch (err) {
      alert(err?.response?.data?.message || "Delete failed");
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/api/tickets/${editing._id}`, {
        title: editing.title,
        price: Number(editing.price),
        quantity: Number(editing.quantity),
        fromLocation: editing.fromLocation,
        toLocation: editing.toLocation,
      });
      setEditing(null);
      loadTickets();
    } catch (err) {
      alert(err?.response?.data?.message || "Update failed");
    }
  };

  return (
    <DashboardShell requiredRole="vendor">
      <MotionConfig reducedMotion="user">
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-violet-600 dark:text-fuchsia-300">
              Inventory
            </p>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white md:text-3xl">
              My Added <span className="text-gradient-aurora">Tickets</span>
            </h1>
          </motion.div>

          {loading ? (
            <div className="flex justify-center py-14">
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-fuchsia-500 border-t-transparent" />
            </div>
          ) : tickets.length === 0 ? (
            <div className="aurora-card p-10 text-center text-slate-500 dark:text-slate-400">
              No tickets added yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {tickets.map((t, idx) => (
                <VendorTicketCard
                  key={t._id}
                  ticket={t}
                  index={idx}
                  onEdit={setEditing}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}

          <AnimatePresence>
            {editing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
              >
                <motion.form
                  initial={{ opacity: 0, scale: 0.95, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  onSubmit={handleUpdate}
                  className="aurora-card w-full max-w-md space-y-4 p-6"
                >
                  <div className="relative z-10 flex items-center justify-between">
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      Update Ticket
                    </h2>
                    <button
                      type="button"
                      onClick={() => setEditing(null)}
                      className="rounded-lg p-1 text-slate-500 hover:bg-slate-900/10 dark:hover:bg-white/10"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={editing.title}
                    onChange={(e) =>
                      setEditing({ ...editing, title: e.target.value })
                    }
                    className="relative z-10 w-full rounded-xl border border-slate-900/15 bg-white/85 px-4 py-2.5 text-sm text-slate-900 focus:border-violet-500 focus:outline-none dark:border-white/15 dark:bg-slate-950/75 dark:text-white dark:focus:border-fuchsia-400"
                  />
                  <div className="relative z-10 grid grid-cols-2 gap-3">
                    <input
                      type="number"
                      value={editing.price}
                      onChange={(e) =>
                        setEditing({ ...editing, price: e.target.value })
                      }
                      className="rounded-xl border border-slate-900/15 bg-white/85 px-4 py-2.5 text-sm text-slate-900 focus:border-violet-500 focus:outline-none dark:border-white/15 dark:bg-slate-950/75 dark:text-white dark:focus:border-fuchsia-400"
                    />
                    <input
                      type="number"
                      value={editing.quantity}
                      onChange={(e) =>
                        setEditing({ ...editing, quantity: e.target.value })
                      }
                      className="rounded-xl border border-slate-900/15 bg-white/85 px-4 py-2.5 text-sm text-slate-900 focus:border-violet-500 focus:outline-none dark:border-white/15 dark:bg-slate-950/75 dark:text-white dark:focus:border-fuchsia-400"
                    />
                  </div>
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.98 }}
                    className="premium-btn relative z-10 w-full rounded-xl py-2.5 text-sm font-bold"
                  >
                    Save Changes
                  </motion.button>
                </motion.form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </MotionConfig>
    </DashboardShell>
  );
}