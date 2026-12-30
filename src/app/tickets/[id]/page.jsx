"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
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
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");
const DEFAULT_TICKET_IMG = "https://i.ibb.co/4pDNDk1/avatar.png";

function formatUSD(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
}

function getStoredToken(contextToken, contextUser) {
  const candidates = [contextToken, contextUser?.token];

  if (typeof window !== "undefined") {
    const keys = [
      "ticketbari_token",
      "token",
      "accessToken",
      "authToken",
      "jwt",
    ];
    for (const k of keys) {
      candidates.push(window.localStorage.getItem(k));
      candidates.push(window.sessionStorage.getItem(k));
    }

    try {
      const rawUser =
        window.localStorage.getItem("user") ||
        window.localStorage.getItem("ticketbari_user");
      if (rawUser) {
        const parsed = JSON.parse(rawUser);
        candidates.push(parsed?.token, parsed?.accessToken);
      }
    } catch {
      return null;
    }
  }

  for (const raw of candidates) {
    if (!raw || typeof raw !== "string") continue;
    const cleaned = raw.replace(/^Bearer\s+/i, "").trim();
    if (
      cleaned &&
      cleaned !== "null" &&
      cleaned !== "undefined" &&
      cleaned.split(".").length === 3
    ) {
      return cleaned;
    }
  }
  return null;
}

function TransportIcon({ type, className = "w-4 h-4" }) {
  const key = String(type || "").toLowerCase();
  if (key.includes("train")) return <Train className={className} />;
  if (
    key.includes("launch") ||
    key.includes("ship") ||
    key.includes("ferry")
  ) {
    return <Ship className={className} />;
  }
  if (
    key.includes("plane") ||
    key.includes("flight") ||
    key.includes("air")
  ) {
    return <Plane className={className} />;
  }
  return <Bus className={className} />;
}

function getCountdownParts(departureValue, nowMs) {
  if (!departureValue) {
    return { expired: false, text: "Departure countdown unavailable", units: [] };
  }
  const raw =
    typeof departureValue === "object" && departureValue?.$date
      ? departureValue.$date
      : departureValue;
  const target = new Date(raw).getTime();
  if (Number.isNaN(target)) {
    return { expired: false, text: "Departure countdown unavailable", units: [] };
  }

  const diff = target - nowMs;
  if (diff <= 0) {
    return { expired: true, text: "Departure time passed", units: [] };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return {
    expired: false,
    text: `${days}d : ${hours}h : ${minutes}m : ${seconds}s`,
    units: [
      { label: "Days", value: String(days).padStart(2, "0") },
      { label: "Hours", value: String(hours).padStart(2, "0") },
      { label: "Mins", value: String(minutes).padStart(2, "0") },
      { label: "Secs", value: String(seconds).padStart(2, "0") },
    ],
  };
}

export default function TicketDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user, token, loading: authLoading, logout } = useAuth();
  const cardRef = useRef(null);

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
            data?.message ||
              `Ticket not found or failed to load (${res.status}).`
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

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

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
      setBookingError(
        `Booking quantity can't be greater than ${availableQty}.`
      );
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
            `${
              data?.message || "Unauthorized: Invalid token"
            } — Please log out and log in again.`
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
      <div className="flex min-h-[65vh] flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400">
        <Loader2 className="h-8 w-8 animate-spin text-fuchsia-500" />
        <span className="text-sm font-semibold">Loading ticket details...</span>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <section className="mx-auto max-w-3xl space-y-4 px-4 py-14 text-center">
        <div className="space-y-1 rounded-3xl border border-rose-500/35 bg-rose-500/10 p-6 text-sm text-rose-600 dark:text-rose-300">
          <p className="font-semibold">{error || "Ticket not found."}</p>
          <p className="text-xs opacity-80">ID: {String(ticketId || "")}</p>
        </div>
        <Link
          href="/tickets"
          className="inline-flex items-center gap-2 text-sm font-semibold text-violet-600 hover:underline dark:text-fuchsia-300"
        >
          <ArrowLeft className="h-4 w-4" /> Back to All Tickets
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

  const totalPrice = unitPrice * Math.max(1, Number(bookingQty) || 1);

  return (
    <MotionConfig reducedMotion="user">
      <section className="mx-auto max-w-6xl space-y-6 px-4 py-12">
        <Link
          href="/tickets"
          className="group inline-flex items-center gap-2 rounded-full border border-slate-900/10 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:border-violet-500/40 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:border-fuchsia-400/50"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
          Back to All Tickets
        </Link>

        <AnimatePresence>
          {bookingSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-medium text-emerald-700 dark:text-emerald-300"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{bookingSuccess}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          initial={{ opacity: 0, y: 36, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="aurora-card grid grid-cols-1 overflow-hidden lg:grid-cols-2"
        >
          <div className="relative h-72 overflow-hidden bg-slate-200 dark:bg-slate-900 lg:h-full">
            <img
              src={ticket.image || ticket.photoURL || DEFAULT_TICKET_IMG}
              alt={ticket.title || "Ticket"}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05030d]/80 via-transparent to-transparent" />
            <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/75 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-md">
              <TransportIcon
                type={ticket.transportType}
                className="h-3.5 w-3.5 text-teal-300"
              />
              {ticket.transportType || "Bus"}
            </span>
          </div>

          <div className="relative z-10 flex flex-col justify-between space-y-6 p-6 sm:p-8">
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-violet-600 dark:text-fuchsia-300">
                    <Sparkles className="h-3.5 w-3.5 text-amber-500 dark:text-amber-300" />
                    Verified Departure
                  </div>
                  <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                    {ticket.title || "Untitled Ticket"}
                  </h1>
                </div>
                <div className="shrink-0 rounded-2xl bg-gradient-to-br from-fuchsia-600 via-violet-600 to-teal-500 px-4 py-2 text-right text-white shadow-[0_12px_28px_-10px_rgba(168,85,247,0.85)]">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-white/80">
                    Per Seat
                  </p>
                  <p className="text-xl font-black">{formatUSD(unitPrice)}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-900/10 bg-slate-900/[0.03] p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
                  <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <MapPin className="h-3.5 w-3.5 text-violet-600 dark:text-fuchsia-400" />
                    Route
                  </p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {ticket.fromLocation || ticket.from || "Origin"} →{" "}
                    {ticket.toLocation || ticket.to || "Destination"}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-900/10 bg-slate-900/[0.03] p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
                  <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <Clock className="h-3.5 w-3.5 text-amber-500 dark:text-amber-300" />
                    Departure
                  </p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {formattedDeparture}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-slate-900/10 bg-slate-900/[0.03] px-4 py-3 text-sm dark:border-white/10 dark:bg-white/[0.04]">
                <span className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
                  <Ticket className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                  Available Seats
                </span>
                <strong className="text-lg font-black text-slate-900 dark:text-white">
                  {availableQty}
                </strong>
              </div>

              <div
                className={cn(
                  "rounded-2xl border p-4",
                  countdown.expired
                    ? "border-rose-500/35 bg-rose-500/10 text-rose-600 dark:text-rose-300"
                    : "border-violet-500/25 bg-gradient-to-r from-violet-500/10 via-fuchsia-500/10 to-teal-500/10 dark:border-fuchsia-400/30"
                )}
              >
                <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-600 dark:text-fuchsia-300">
                  Live Departure Countdown
                </p>
                {countdown.units.length > 0 ? (
                  <div className="grid grid-cols-4 gap-2">
                    {countdown.units.map((u) => (
                      <div
                        key={u.label}
                        className="rounded-xl border border-slate-900/10 bg-white/80 py-2 text-center dark:border-white/10 dark:bg-slate-950/70"
                      >
                        <p className="font-mono text-lg font-black text-slate-900 dark:text-white">
                          {u.value}
                        </p>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          {u.label}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm font-bold">{countdown.text}</p>
                )}
              </div>

              {perks.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                    Included Perks
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {perks.map((perk) => (
                      <span
                        key={perk}
                        className="rounded-full border border-slate-900/10 bg-slate-900/[0.04] px-3 py-1 text-xs font-semibold text-slate-800 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200"
                      >
                        {perk}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {ticket.vendorName && (
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <ShieldCheck className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
                  <span>
                    Operator:{" "}
                    <strong className="text-slate-800 dark:text-slate-200">
                      {ticket.vendorName}
                    </strong>{" "}
                    ({ticket.vendorEmail || "Verified"})
                  </span>
                </div>
              )}
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              disabled={isBookingDisabled}
              onClick={() => {
                setBookingError("");
                setBookingQty(1);
                setModalOpen(true);
              }}
              className="premium-btn w-full rounded-2xl py-4 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50"
            >
              {countdown.expired
                ? "Departure Passed"
                : availableQty <= 0
                ? "Sold Out"
                : "Book Now"}
            </motion.button>
          </div>
        </motion.div>

        <AnimatePresence>
          {modalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
            >
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.97 }}
                transition={{ type: "spring", stiffness: 360, damping: 28 }}
                className="aurora-card w-full max-w-md space-y-5 bg-white/95 p-6 dark:bg-[#090616]/95"
              >
                <div className="relative z-10 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-violet-600 dark:text-fuchsia-300">
                      Confirm Seats
                    </p>
                    <h2 className="text-xl font-black text-slate-900 dark:text-white">
                      Book Ticket
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-xl p-1.5 text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <form
                  onSubmit={handleConfirmBooking}
                  className="relative z-10 space-y-4"
                >
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      Quantity (Max: {availableQty})
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={availableQty}
                      required
                      value={bookingQty}
                      onChange={(e) => setBookingQty(Number(e.target.value))}
                      className="w-full rounded-2xl border border-slate-900/15 bg-white/90 px-4 py-3 text-sm text-slate-900 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/25 dark:border-white/15 dark:bg-slate-950/80 dark:text-white dark:focus:border-fuchsia-400"
                    />
                  </div>

                  <div className="flex items-center justify-between rounded-2xl border border-slate-900/10 bg-slate-900/[0.04] p-4 text-sm dark:border-white/10 dark:bg-white/[0.05]">
                    <span className="font-medium text-slate-600 dark:text-slate-300">
                      Total Price
                    </span>
                    <strong className="text-gradient-aurora text-xl font-black">
                      {formatUSD(totalPrice)}
                    </strong>
                  </div>

                  {bookingError && (
                    <div className="flex items-center justify-between gap-2 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-300">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{bookingError}</span>
                      </div>
                      {typeof logout === "function" && (
                        <button
                          type="button"
                          onClick={async () => {
                            await logout();
                            router.replace("/login");
                          }}
                          className="shrink-0 font-semibold underline"
                        >
                          Re-login
                        </button>
                      )}
                    </div>
                  )}

                  <div className="flex gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setModalOpen(false)}
                      className="flex-1 rounded-2xl border border-slate-900/15 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-900/5 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="premium-btn flex-1 rounded-2xl py-3 text-sm font-bold disabled:opacity-60"
                    >
                      {submitting ? "Booking..." : "Confirm Booking"}
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </MotionConfig>
  );
}