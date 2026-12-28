"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { MapPin, Calendar, Sparkles, User, Mail, X } from "lucide-react";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import Countdown from "@/components/Countdown";

export default function TicketDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [bookingQty, setBookingQty] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }

    api
      .get(`/api/tickets/${id}`)
      .then((res) => setTicket(res.data.ticket))
      .catch(() => setError("Ticket not found or failed to load."))
      .finally(() => setLoading(false));
  }, [id, user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="w-10 h-10 rounded-full border-4 border-teal-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="glass-panel rounded-3xl p-12 text-center text-rose-600">
        {error || "Ticket not found."}
      </div>
    );
  }

  const isExpired = new Date(ticket.departureDateTime) <= new Date();
  const isSoldOut = ticket.quantity === 0;
  const bookDisabled = isExpired || isSoldOut || user.role !== "user";

  const handleBooking = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const qty = Number(bookingQty);
    if (!qty || qty < 1) {
      setError("Quantity must be at least 1.");
      return;
    }
    if (qty > ticket.quantity) {
      setError(`Booking quantity cannot exceed available tickets (${ticket.quantity}).`);
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/api/bookings", {
        ticketId: ticket._id,
        bookingQuantity: qty,
      });
      setMessage("Booking submitted! Status is pending vendor approval.");
      setModalOpen(false);
      router.push("/dashboard/user/bookings");
    } catch (err) {
      setError(err?.response?.data?.message || "Booking failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="glass-panel rounded-[2rem] overflow-hidden grid grid-cols-1 lg:grid-cols-2">
        <div className="h-72 lg:h-full min-h-[340px] bg-slate-200 dark:bg-slate-800">
          <img
            src={ticket.image}
            alt={ticket.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 md:p-10 space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-3.5 py-1 rounded-full text-xs font-bold bg-teal-600 text-white">
                {ticket.transportType}
              </span>
              <Countdown targetDate={ticket.departureDateTime} />
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">{ticket.title}</h1>

            <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <p className="flex items-center gap-2 font-medium">
                <MapPin className="w-4 h-4 text-teal-600" />
                <span>{ticket.fromLocation} → {ticket.toLocation}</span>
              </p>
              <p className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-amber-500" />
                <span>Departure: {new Date(ticket.departureDateTime).toLocaleString()}</span>
              </p>
              <p className="flex items-center gap-2">
                <User className="w-4 h-4 text-indigo-500" />
                <span>Vendor: {ticket.vendorName}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400" />
                <span>{ticket.vendorEmail}</span>
              </p>
            </div>

            {ticket.perks?.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {ticket.perks.map((perk) => (
                  <span
                    key={perk}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  >
                    <Sparkles className="w-3 h-3 text-teal-500" />
                    {perk}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs text-slate-500">Price per unit</p>
                <p className="text-3xl font-extrabold text-teal-600">${ticket.price}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Available quantity</p>
                <p className="text-xl font-bold">{ticket.quantity}</p>
              </div>
            </div>

            {message && (
              <p className="text-sm text-emerald-600 font-medium">{message}</p>
            )}
            {error && (
              <p className="text-sm text-rose-600 font-medium">{error}</p>
            )}

            <button
              type="button"
              disabled={bookDisabled}
              onClick={() => {
                setError("");
                setModalOpen(true);
              }}
              className="premium-btn w-full py-3.5 rounded-2xl text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isExpired
                ? "Departure Passed"
                : isSoldOut
                ? "Sold Out"
                : user.role !== "user"
                ? "Only Users Can Book"
                : "Book Now"}
            </button>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel rounded-3xl p-6 md:p-8 w-full max-w-md space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Book Ticket</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-xl hover:bg-slate-200/60 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBooking} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">
                  Quantity (Max: {ticket.quantity})
                </label>
                <input
                  type="number"
                  min={1}
                  max={ticket.quantity}
                  value={bookingQty}
                  onChange={(e) => setBookingQty(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80"
                />
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300">
                Total Price:{" "}
                <strong className="text-teal-600">
                  ${(Number(bookingQty) || 0) * ticket.price}
                </strong>
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="premium-btn w-full py-3 rounded-2xl text-sm font-bold disabled:opacity-60"
              >
                {submitting ? "Submitting..." : "Confirm Booking Request"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}