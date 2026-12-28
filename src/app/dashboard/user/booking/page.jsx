"use client";

import { useEffect, useState } from "react";
import { CreditCard, MapPin } from "lucide-react";
import api from "@/lib/api";
import DashboardShell from "@/components/DashboardShell";
import Countdown from "@/components/Countdown";
import StripePayModal from "@/components/StripePayModal";

const STATUS_STYLE = {
  pending: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  accepted: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
  rejected: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
  paid: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
};

export default function MyBookedTicketsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/api/bookings/mine");
      setBookings(data.bookings || []);
    } catch {
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  return (
    <DashboardShell requiredRole="user">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold">My Booked Tickets</h1>
          <p className="text-sm text-slate-500">
            Pay once your booking is accepted by the vendor and before departure.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-14">
            <div className="w-9 h-9 rounded-full border-4 border-teal-600 border-t-transparent animate-spin" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="glass-panel rounded-3xl p-10 text-center text-slate-500">
            You have no bookings yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {bookings.map((b) => {
              const expired = new Date(b.departureDateTime) <= new Date();
              const canPay = b.status === "accepted" && !expired;

              return (
                <div key={b._id} className="glass-panel rounded-3xl overflow-hidden flex flex-col">
                  <div className="h-40 w-full bg-slate-200 dark:bg-slate-800 relative">
                    <img
                      src={b.ticketImage || "https://i.ibb.co/4pDNDk1/avatar.png"}
                      alt={b.ticketTitle}
                      className="w-full h-full object-cover"
                    />
                    <span
                      className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold capitalize border ${
                        STATUS_STYLE[b.status] || ""
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <h3 className="text-lg font-bold line-clamp-1">{b.ticketTitle}</h3>
                      <p className="text-sm text-slate-500 flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-teal-600" />
                        <span>{b.fromLocation} → {b.toLocation}</span>
                      </p>
                      <p className="text-xs text-slate-500">
                        Departure: {new Date(b.departureDateTime).toLocaleString()}
                      </p>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-sm">
                          Qty: <strong>{b.bookingQuantity}</strong> • Total:{" "}
                          <strong className="text-teal-600">${b.totalPrice}</strong>
                        </span>
                        <Countdown targetDate={b.departureDateTime} compact />
                      </div>
                    </div>

                    {canPay && (
                      <button
                        type="button"
                        onClick={() => setSelectedBooking(b)}
                        className="premium-btn w-full py-2.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2"
                      >
                        <CreditCard className="w-4 h-4" />
                        <span>Pay Now</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {selectedBooking && (
          <StripePayModal
            booking={selectedBooking}
            onClose={() => setSelectedBooking(null)}
            onSuccess={() => {
              setSelectedBooking(null);
              loadBookings();
            }}
          />
        )}
      </div>
    </DashboardShell>
  );
}