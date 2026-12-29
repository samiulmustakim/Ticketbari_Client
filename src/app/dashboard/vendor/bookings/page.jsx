"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import DashboardShell from "@/components/DashboardShell";

export default function RequestedBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBookings = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/api/bookings/vendor/requests");
      setBookings(data.bookings || []);
    } catch (err) {
      console.error("VENDOR REQUESTS ERROR:", err?.response?.data || err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to load requested bookings"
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
    try {
      await api.patch(`/api/bookings/${id}/status`, { status });
      loadBookings();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to update status");
    }
  };

  return (
    <DashboardShell requiredRole="vendor">
      <div className="space-y-6">
        <h1 className="text-2xl md:text-3xl font-extrabold">
          Requested Bookings
        </h1>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 text-sm">
            {error}
          </div>
        )}

        <div className="glass-panel rounded-3xl overflow-x-auto">
          {loading ? (
            <div className="flex justify-center py-14">
              <div className="w-9 h-9 rounded-full border-4 border-teal-600 border-t-transparent animate-spin" />
            </div>
          ) : bookings.length === 0 ? (
            <div className="p-10 text-center text-slate-500">
              No booking requests yet.
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-3.5 px-4">User</th>
                  <th className="py-3.5 px-4">Ticket</th>
                  <th className="py-3.5 px-4">Qty</th>
                  <th className="py-3.5 px-4">Total</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                {bookings.map((b) => (
                  <tr key={b._id}>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold">{b.userName}</p>
                      <p className="text-xs text-slate-500">{b.userEmail}</p>
                    </td>
                    <td className="py-3.5 px-4">{b.ticketTitle}</td>
                    <td className="py-3.5 px-4">{b.bookingQuantity}</td>
                    <td className="py-3.5 px-4 font-bold text-teal-600">
                      ৳{b.totalPrice}
                    </td>
                    <td className="py-3.5 px-4 capitalize font-semibold">
                      {b.status}
                    </td>
                    <td className="py-3.5 px-4 space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        disabled={b.status !== "pending"}
                        onClick={() => updateStatus(b._id, "accepted")}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold disabled:opacity-40"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        disabled={b.status !== "pending"}
                        onClick={() => updateStatus(b._id, "rejected")}
                        className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold disabled:opacity-40"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}