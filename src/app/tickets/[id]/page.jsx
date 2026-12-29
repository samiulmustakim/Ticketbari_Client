"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Bus,
  Train,
  Ship,
  Plane,
  Clock,
  MapPin,
  Ticket,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(
  /\/+$/,
  ""
);
const DEFAULT_TICKET_IMG = "https://i.ibb.co/4pDNDk1/avatar.png";

function getStoredToken(contextToken, contextUser) {
  const candidates = [contextToken, contextUser?.token];

  if (typeof window !== "undefined") {
    const keys = ["ticketbari_token", "token", "accessToken", "authToken", "jwt"];
    for (const k of keys) {
      candidates.push(window.localStorage.getItem(k));
      candidates.push(window.sessionStorage.getItem(k));
    }

    try {
      const rawUser = window.localStorage.getItem("user") || window.localStorage.getItem("ticketbari_user");
      if (rawUser) {
        const parsed = JSON.parse(rawUser);
        candidates.push(parsed?.token, parsed?.accessToken);
      }
    } catch {
      // ignore invalid JSON
    }
  }

  for (const raw of candidates) {
    if (!raw || typeof raw !== "string") continue;
    const cleaned = raw.replace(/^Bearer\s+/i, "").trim();
    if (cleaned && cleaned !== "null" && cleaned !== "undefined" && cleaned.split(".").length === 3) {
      return cleaned;
    }
  }
  return null;
}

function TransportIcon({ type }) {
  const key = String(type || "").toLowerCase();
  if (key.includes("train")) return <Train className="w-4 h-4" />;
  if (key.includes("launch") || key.includes("ship") || key.includes("ferry")) {
    return <Ship className="w-4 h-4" />;
  }
  if (key.includes("plane") || key.includes("flight") || key.includes("air")) {
    return <Plane className="w-4 h-4" />;
  }
  return <Bus className="w-4 h-4" />;
}

function getCountdownParts(departureValue, nowMs) {
  if (!departureValue) {
    return { expired: false, text: "Departure countdown unavailable" };
  }
  const raw =
    typeof departureValue === "object" && departureValue?.$date
      ? departureValue.$date
      : departureValue;
  const target = new Date(raw).getTime();
  if (Number.isNaN(target)) {
    return { expired: false, text: "Departure countdown unavailable" };
  }

  const diff = target - nowMs;
  if (diff <= 0) {
    return { expired: true, text: "Departure time passed" };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return {
    expired: false,
    text: `${days}d : ${hours}h : ${minutes}m : ${seconds}s`,
  };
}

export default function TicketDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user, token, loading: authLoading, logout } = useAuth();

  const ticketId = params?.id;

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [nowMs, setNowMs] = useState(Date.now());

  const [modalOpen, setModalOpen] = useState(false);
  const [bookingQty, setBookingQty] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!ticketId) return;
    let active = true;

    async function loadTicket() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API_BASE}/api/tickets/${ticketId}`, {
          cache: "no-store",
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(
            data?.message || `Ticket not found or failed to load (${res.status}).`
          );
        }

        const item = data?.ticket || data?.data || data;
        if (!item || (!item._id && !item.id && !item.title)) {
          throw new Error("Ticket not found or failed to load.");
        }

        if (active) setTicket(item);
      } catch (err) {
        if (active) {
          setError(err?.message || "Failed to load ticket details.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTicket();
    return () => {
      active = false;
    };
  }, [ticketId]);

  const availableQty = Number(ticket?.quantity ?? ticket?.ticketQuantity ?? 0);
  const unitPrice = Number(ticket?.price || 0);
  const departureRaw =
    ticket?.departureDateTime || ticket?.departureDate || ticket?.departureTime;

  const countdown = useMemo(
    () => getCountdownParts(departureRaw, nowMs),
    [departureRaw, nowMs]
  );

  const isBookingDisabled = countdown.expired || availableQty <= 0;

  const perks = useMemo(() => {
    if (!ticket?.perks) return [];
    if (Array.isArray(ticket.perks)) return ticket.perks;
    return String(ticket.perks)
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean);
  }, [ticket]);

  async function handleConfirmBooking(e) {
    e.preventDefault();
    setBookingError("");
    setBookingSuccess("");

    const qty = Number(bookingQty);
    if (!Number.isInteger(qty) || qty < 1) {
      setBookingError("Please enter at least 1 ticket.");
      return;
    }
    if (qty > availableQty) {
      setBookingError(`Booking quantity can't be greater than ${availableQty}.`);
      return;
    }
    if (countdown.expired) {
      setBookingError("Departure date and time have already passed.");
      return;
    }

    setSubmitting(true);
    try {
      const activeToken = getStoredToken(token, user);
      const headers = { "Content-Type": "application/json" };
      if (activeToken) {
        headers.Authorization = `Bearer ${activeToken}`;
      }

      const res = await fetch(`${API_BASE}/api/bookings`, {
        method: "POST",
        headers,
        credentials: "include",
        body: JSON.stringify({
          ticketId: ticket._id || ticket.id,
          quantity: qty,
          totalPrice: unitPrice * qty,
          status: "pending",
          userEmail: user?.email,
          userName: user?.name,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401) {
          setBookingError(
            `${data?.message || "Unauthorized: Invalid token"} — Please log out and log in again.`
          );
        } else {
          setBookingError(data?.message || "Failed to submit booking.");
        }
        return;
      }

      setBookingSuccess("Booking created with Pending status! Redirecting...");
      setModalOpen(false);
      router.push("/dashboard/user/bookings");
      router.refresh();
    } catch {
      setBookingError(`Network error while booking. Check ${API_BASE}.`);
    } finally {
      setSubmitting(false);
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center gap-2 text-slate-500">
        <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
        <span className="text-sm font-medium">Loading ticket details...</span>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <section className="max-w-3xl mx-auto px-4 py-14 text-center space-y-4">
        <div className="p-6 rounded-3xl bg-rose-500/10 border border-rose-500/30 text-rose-600 text-sm space-y-1">
          <p className="font-semibold">{error || "Ticket not found."}</p>
          <p className="text-xs opacity-80">ID: {String(ticketId || "")}</p>
        </div>
        <Link
          href="/tickets"
          className="inline-flex items-center gap-2 text-sm font-semibold text-teal-600 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to All Tickets
        </Link>
      </section>
    );
  }

  const formattedDeparture = (() => {
    if (!departureRaw) return "Schedule TBA";
    const raw =
      typeof departureRaw === "object" && departureRaw?.$date
        ? departureRaw.$date
        : departureRaw;
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? String(raw) : d.toLocaleString("en-GB");
  })();

  return (
    <section className="max-w-5xl mx-auto px-4 py-10 space-y-6">
      <Link
        href="/tickets"
        className="inline-flex items-center gap-2 text-sm font-semibold text-teal-600 hover:underline"
      >
        <ArrowLeft className="w-4 h-4" /> Back to All Tickets
      </Link>

      {bookingSuccess && (
        <div className="flex items-center gap-2 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{bookingSuccess}</span>
        </div>
      )}

      <div className="glass-panel rounded-3xl overflow-hidden border border-white/10 shadow-xl grid grid-cols-1 lg:grid-cols-2">
        <img
          src={ticket.image || ticket.photoURL || DEFAULT_TICKET_IMG}
          alt={ticket.title || "Ticket"}
          referrerPolicy="no-referrer"
          className="w-full h-72 lg:h-full object-cover"
        />

        <div className="p-6 sm:p-8 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-teal-500/15 text-teal-600">
                <TransportIcon type={ticket.transportType} />
                {ticket.transportType || "Bus"}
              </span>
              <span className="text-2xl font-extrabold text-teal-600">৳{unitPrice}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {ticket.title || "Untitled Ticket"}
            </h1>

            <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <p className="flex items-center gap-2 font-semibold">
                <MapPin className="w-4 h-4 text-teal-600" />
                {ticket.fromLocation || ticket.from || "Origin"} →{" "}
                {ticket.toLocation || ticket.to || "Destination"}
              </p>
              <p className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-teal-600" />
                Departure: {formattedDeparture}
              </p>
              <p className="flex items-center gap-2">
                <Ticket className="w-4 h-4 text-teal-600" />
                Available Quantity: <strong>{availableQty}</strong>
              </p>
            </div>

            <div
              className={`p-3.5 rounded-2xl border text-sm font-bold ${
                countdown.expired
                  ? "bg-rose-500/10 border-rose-500/30 text-rose-600"
                  : "bg-teal-500/10 border-teal-500/30 text-teal-700 dark:text-teal-300"
              }`}
            >
              Countdown: {countdown.text}
            </div>

            {perks.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Perks
                </p>
                <div className="flex flex-wrap gap-2">
                  {perks.map((perk) => (
                    <span
                      key={perk}
                      className="text-xs font-medium px-3 py-1 rounded-full bg-slate-200/70 dark:bg-slate-800"
                    >
                      {perk}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {ticket.vendorName && (
              <p className="text-xs text-slate-500">
                Operator: <strong>{ticket.vendorName}</strong> ({ticket.vendorEmail || "Verified"})
              </p>
            )}
          </div>

          <div className="pt-2 space-y-2">
            <button
              type="button"
              disabled={isBookingDisabled}
              onClick={() => {
                setBookingError("");
                setBookingQty(1);
                setModalOpen(true);
              }}
              className="premium-btn w-full py-3.5 rounded-2xl text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {countdown.expired
                ? "Departure Passed"
                : availableQty <= 0
                ? "Sold Out"
                : "Book Now"}
            </button>
          </div>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6 space-y-5 border border-white/15 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Book Ticket</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-200/60 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmBooking} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">
                  Quantity (Max: {availableQty})
                </label>
                <input
                  type="number"
                  min={1}
                  max={availableQty}
                  required
                  value={bookingQty}
                  onChange={(e) => setBookingQty(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800/80 flex items-center justify-between text-sm">
                <span>Total Price</span>
                <strong className="text-lg text-teal-600">
                  ৳{unitPrice * Math.max(1, Number(bookingQty) || 1)}
                </strong>
              </div>

              {bookingError && (
                <div className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 text-xs">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{bookingError}</span>
                  </div>
                  {typeof logout === "function" && (
                    <button
                      type="button"
                      onClick={async () => {
                        await logout();
                        router.replace("/login");
                      }}
                      className="underline font-semibold shrink-0"
                    >
                      Re-login
                    </button>
                  )}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 premium-btn py-2.5 rounded-2xl text-sm font-bold disabled:opacity-60"
                >
                  {submitting ? "Booking..." : "Confirm Booking"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}