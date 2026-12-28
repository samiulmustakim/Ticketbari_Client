"use client";

import { useEffect, useState } from "react";
import { Megaphone, Sparkles } from "lucide-react";
import api from "@/lib/api";
import DashboardShell from "@/components/DashboardShell";

export default function AdvertiseTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [banner, setBanner] = useState({ type: "", text: "" });

  const loadTickets = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/api/admin/tickets");
      const approved = (data.tickets || []).filter((t) => t.verificationStatus === "approved");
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
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-600">Homepage Spotlight</p>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Advertise Tickets</h1>
            <p className="text-sm text-slate-500">
              Curate up to 6 approved tickets for the landing page showcase.
            </p>
          </div>

          <div className="glass-panel rounded-2xl px-4 py-2.5 flex items-center gap-3 border border-teal-500/30">
            <Megaphone className="w-4 h-4 text-teal-600" />
            <span className="text-sm font-extrabold">
              Slots Used: {advertisedCount} / 6
            </span>
          </div>
        </div>

        {/* Visual 6-Slot Meter */}
        <div className="grid grid-cols-6 gap-2">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className={`h-2 rounded-full transition-all ${
                idx < advertisedCount
                  ? "bg-gradient-to-r from-teal-500 to-emerald-500 shadow-sm shadow-teal-500/40"
                  : "bg-slate-200 dark:bg-slate-800"
              }`}
            />
          ))}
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
          ) : tickets.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              No approved tickets available to advertise yet.
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="border-b border-slate-200/80 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-4 px-5">Ticket</th>
                  <th className="py-4 px-5">Route</th>
                  <th className="py-4 px-5">Fare</th>
                  <th className="py-4 px-5 text-right">Spotlight</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/70">
                {tickets.map((t) => {
                  const limitReached = !t.isAdvertised && advertisedCount >= 6;
                  return (
                    <tr key={t._id} className="hover:bg-teal-500/[0.04] transition-colors">
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <img
                            src={t.image || "https://i.ibb.co/4pDNDk1/avatar.png"}
                            alt={t.title}
                            className="w-11 h-11 rounded-2xl object-cover border border-slate-200 dark:border-slate-800"
                          />
                          <div>
                            <p className="font-bold">{t.title}</p>
                            <p className="text-xs text-slate-500">{t.transportType}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-5 text-slate-600 dark:text-slate-300">
                        {t.fromLocation} → {t.toLocation}
                      </td>
                      <td className="py-4 px-5 font-extrabold text-teal-600">${t.price}</td>
                      <td className="py-4 px-5 text-right">
                        <button
                          type="button"
                          disabled={busyId === t._id || limitReached}
                          onClick={() => toggleAdvertise(t)}
                          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition disabled:opacity-40 ${
                            t.isAdvertised
                              ? "bg-amber-400 text-slate-950 hover:bg-amber-300"
                              : "premium-btn"
                          }`}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{t.isAdvertised ? "Unadvertise" : "Advertise"}</span>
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