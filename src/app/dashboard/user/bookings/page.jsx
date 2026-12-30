"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import { CreditCard, MapPin } from "lucide-react";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import Countdown from "@/components/Countdown";
import StripePayModal from "@/components/StripePayModal";
import { cn } from "@/lib/utils";

const STATUS_STYLE = {
  pending:
    "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35",
  accepted:
    "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/35",
  rejected:
    "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35",
  paid:
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35",
};

function BookingCard({ booking, index, onPay }) {
  const cardRef = useRef(null);
  const expired = new Date(booking.departureDateTime) <= new Date();
  const canPay = booking.status === "accepted" && !expired;
  const showCountdown = booking.status !== "rejected";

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
      <div className="relative h-40 w-full bg-slate-200 dark:bg-slate-900">
        <img
          src={booking.ticketImage || "https://i.ibb.co/4pDNDk1/avatar.png"}
          alt={booking.ticketTitle}
          className="h-full w-full object-cover"
        />
        <span
          className={cn(
            "absolute top-3 right-3 rounded-full border px-3 py-1 text-xs font-bold capitalize backdrop-blur-md",
            STATUS_STYLE[booking.status] || ""
          )}
        >
          {booking.status}
        </span>
      </div>

      <div className="relative z-10 flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="space-y-2">
          <h3 className="line-clamp-1 text-lg font-bold text-slate-900 dark:text-white">
            {booking.ticketTitle}
          </h3>
          <p className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
            <MapPin className="h-4 w-4 text-violet-600 dark:text-fuchsia-400" />
            <span>
              {booking.fromLocation} → {booking.toLocation}
            </span>
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Departure: {new Date(booking.departureDateTime).toLocaleString()}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-sm text-slate-700 dark:text-slate-300">
              Qty: <strong>{booking.bookingQuantity}</strong> • Total:{" "}
              <strong className="text-violet-700 dark:text-fuchsia-300">
                ${booking.totalPrice}
              </strong>
            </span>
            {showCountdown && (
              <Countdown targetDate={booking.departureDateTime} compact />
            )}
          </div>
        </div>

        {canPay && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => onPay(booking)}
            className="premium-btn flex w-full items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-bold"
          >
            <CreditCard className="h-4 w-4" />
            <span>Pay Now</span>
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}

export default function MyBookedTicketsPage() {
  const { user, token, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const savedToken =
        token ||
        (typeof window !== "undefined"
          ? localStorage.getItem("ticketbari_token") ||
            localStorage.getItem("token") ||
            localStorage.getItem("accessToken")
          : "");

      const { data } = await api.get("/api/bookings/mine", {
        headers: savedToken ? { Authorization: `Bearer ${savedToken}` } : {},
      });
      setBookings(data?.bookings || (Array.isArray(data) ? data : []));
    } catch {
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setBookings([]);
      setLoading(false);
      return;
    }
    loadBookings();
  }, [authLoading, user, loadBookings]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-violet-600 dark:text-fuchsia-300">
            Reservations
          </p>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white md:text-3xl">
            My Booked <span className="text-gradient-aurora">Tickets</span>
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Pay once your booking is accepted by the vendor and before
            departure.
          </p>
        </motion.div>

        {authLoading || loading ? (
          <div className="flex justify-center py-14">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-fuchsia-500 border-t-transparent" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="aurora-card p-10 text-center text-slate-500 dark:text-slate-400">
            You have no bookings yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {bookings.map((b, idx) => (
              <BookingCard
                key={b._id}
                booking={b}
                index={idx}
                onPay={setSelectedBooking}
              />
            ))}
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
    </MotionConfig>
  );
}