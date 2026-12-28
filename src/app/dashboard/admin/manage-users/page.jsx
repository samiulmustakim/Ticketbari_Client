"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, XCircle, Search, MapPin, Ticket } from "lucide-react";
import api from "@/lib/api";
import DashboardShell from "@/components/DashboardShell";

const STATUS_STYLE = {
  pending: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  approved: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  rejected: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
};

export default function ManageTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [busyId, setBusyId] = useState("");
  const [banner, setBanner] = useState({ type: "", text: "" });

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
      approved: tickets.filter((t) => t.verificationStatus === "approved").length,
      rejected: tickets.filter((t) => t.verificationStatus === "rejected").length,
    };
  }, [tickets]);

  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      const matchesFilter = filter === "all" || t.verificationStatus === filter;
      const hay = `${t.title} ${t.vendorName} ${t.vendorEmail} ${t.fromLocation} ${t.toLocation}`.toLowerCase();
      return matchesFilter && hay.includes(query.trim().toLowerCase());
    });
  }, [tickets, filter, query]);

  return (
    <DashboardShell requiredRole="admin">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-teal-600">Moderation Queue</p>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Manage Tickets</h1>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="glass-panel rounded-2xl px-4 py-2">
              <p className="text-[11px] uppercase text-slate-500 font-bold">Pending</p>
              <p className="text-lg font-extrabold text-amber-500">{counts.pending}</p>
            </div>
            <div className="glass-panel rounded-2xl px-4 py-2">
              <p className="text-[11px] uppercase text-slate-500 font-bold">Approved</p>
              <p className="text-lg font-extrabold text-emerald-500">{counts.approved}</p>
            </div>
            <div className="glass-panel rounded-2xl px-4 py-2">
              <p className="text-[11px] uppercase text-slate-500 font-bold">Rejected</p>
              <p className="text-lg font-extrabold text-rose-500">{counts.rejected}</p>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="glass-panel rounded-3xl p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, vendor, or route..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-300/80 dark:border-slate-700/80 bg-white/70 dark:bg-slate-900/70 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {["all", "pending", "approved", "rejected"].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold capitalize transition ${
                  filter === tab
                    ? "bg-teal-600 text-white shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {banner.text && (
          <div
            className={`px-4 py-3 rounded-2xl text-sm font-semibold border ${
              banner.type === "error"
                ? "bg-rose-500/10 border-rose-500/30 text-rose-600"
                : "bg-emerald-500/10 border-emerald-500/30 text-emerald-600"
            }`}
          >
            {banner.text}
          </div>
        )}

        <div className="glass-panel rounded-3xl overflow-x-auto shadow-xl">
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="w-10 h-10 rounded-full border-4 border-teal-600 border-t-transparent animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-slate-500 flex flex-col items-center gap-2">
              <Ticket className="w-7 h-7 text-slate-400" />
              <span>No tickets match your current filter.</span>
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="border-b border-slate-200/80 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-4 px-5">Ticket &amp; Route</th>
                  <th className="py-4 px-5">Vendor</th>
                  <th className="py-4 px-5">Fare / Seats</th>
                  <th className="py-4 px-5">Status</th>
                  <th className="py-4 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/70">
                {filtered.map((t) => {
                  const isBusy = busyId === t._id;
                  return (
                    <tr
                      key={t._id}
                      className="hover:bg-teal-500/[0.04] transition-colors"
                    >
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={t.image || "https://i.ibb.co/4pDNDk1/avatar.png"}
                            alt={t.title}
                            className="w-12 h-12 rounded-2xl object-cover shrink-0 border border-slate-200 dark:border-slate-800"
                          />
                          <div>
                            <p className="font-bold line-clamp-1">{t.title}</p>
                            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3.5 h-3.5 text-teal-600" />
                              <span>
                                {t.fromLocation} → {t.toLocation} • {t.transportType}
                              </span>
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-5">
                        <p className="font-semibold text-xs">{t.vendorName}</p>
                        <p className="text-xs text-slate-500">{t.vendorEmail}</p>
                      </td>
                      <td className="py-4 px-5 whitespace-nowrap">
                        <p className="font-extrabold text-teal-600">${t.price}</p>
                        <p className="text-xs text-slate-500">{t.quantity} left</p>
                      </td>
                      <td className="py-4 px-5">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full text-xs font-bold capitalize border ${
                            STATUS_STYLE[t.verificationStatus] || ""
                          }`}
                        >
                          {t.verificationStatus}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          disabled={isBusy || t.verificationStatus === "approved"}
                          onClick={() => handleVerify(t._id, "approved")}
                          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition disabled:opacity-40"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy || t.verificationStatus === "rejected"}
                          onClick={() => handleVerify(t._id, "rejected")}
                          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition disabled:opacity-40"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}