"use client";

import { useEffect, useState } from "react";
import { Trash2, Pencil, X } from "lucide-react";
import api from "@/lib/api";
import DashboardShell from "@/components/DashboardShell";

const BADGE = {
  pending: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  approved: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  rejected: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
};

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
      <div className="space-y-6">
        <h1 className="text-2xl md:text-3xl font-extrabold">My Added Tickets</h1>

        {loading ? (
          <div className="flex justify-center py-14">
            <div className="w-9 h-9 rounded-full border-4 border-teal-600 border-t-transparent animate-spin" />
          </div>
        ) : tickets.length === 0 ? (
          <div className="glass-panel rounded-3xl p-10 text-center text-slate-500">
            No tickets added yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {tickets.map((t) => {
              const rejected = t.verificationStatus === "rejected";
              return (
                <div key={t._id} className="glass-panel rounded-3xl overflow-hidden flex flex-col">
                  <img src={t.image} alt={t.title} className="h-40 w-full object-cover" />
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`px-3 py-0.5 rounded-full text-xs font-bold capitalize ${BADGE[t.verificationStatus] || ""}`}>
                          {t.verificationStatus}
                        </span>
                        <span className="text-xs font-semibold text-teal-600">
                          {t.isAdvertised ? "Advertised" : "Not Advertised"}
                        </span>
                      </div>
                      <h3 className="font-bold text-lg line-clamp-1">{t.title}</h3>
                      <p className="text-sm text-slate-500">
                        {t.fromLocation} → {t.toLocation} • ${t.price} • Qty: {t.quantity}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={rejected}
                        onClick={() => setEditing({ ...t })}
                        className="flex-1 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold flex items-center justify-center gap-1.5 disabled:opacity-40"
                      >
                        <Pencil className="w-4 h-4" />
                        <span>Update</span>
                      </button>
                      <button
                        type="button"
                        disabled={rejected}
                        onClick={() => handleDelete(t._id)}
                        className="flex-1 py-2 rounded-xl border border-rose-300 dark:border-rose-900 text-rose-600 text-sm font-semibold flex items-center justify-center gap-1.5 disabled:opacity-40"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {editing && (
          <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
            <form onSubmit={handleUpdate} className="glass-panel rounded-3xl p-6 w-full max-w-md space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Update Ticket</h2>
                <button type="button" onClick={() => setEditing(null)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <input
                type="text"
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  value={editing.price}
                  onChange={(e) => setEditing({ ...editing, price: e.target.value })}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
                />
                <input
                  type="number"
                  value={editing.quantity}
                  onChange={(e) => setEditing({ ...editing, quantity: e.target.value })}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
                />
              </div>
              <button type="submit" className="premium-btn w-full py-2.5 rounded-xl text-sm font-bold">
                Save Changes
              </button>
            </form>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}