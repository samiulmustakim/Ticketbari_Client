"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { X, Lock, ShieldCheck, Ticket, CheckCircle2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "";
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

function formatUSD(amount) {
  const value = Number(amount || 0);
  if (!Number.isFinite(value)) return "$0.00";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function getStoredToken() {
  if (typeof window === "undefined") return "";
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("ticketbari_token") ||
    ""
  );
}

function CheckoutForm({ bookings, authToken, onSuccess, onClose }) {
  const stripe = useStripe();
  const elements = useElements();

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isComplete, setIsComplete] = useState(false);

  const totalAmount = useMemo(
    () => bookings.reduce((sum, b) => sum + Number(b.totalPrice || 0), 0),
    [bookings]
  );

  const totalQty = useMemo(
    () => bookings.reduce((sum, b) => sum + Number(b.bookingQuantity || 0), 0),
    [bookings]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements || submitting) return;

    setSubmitting(true);
    setErrorMsg("");

    try {
      const { error: submitError } = await elements.submit();
      if (submitError) {
        setErrorMsg(submitError.message || "Please check your card details.");
        setSubmitting(false);
        return;
      }

      const apiBase =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const isBatch = bookings.length > 1;

      const intentUrl = isBatch
        ? `${apiBase}/api/payments/create-batch-intent`
        : `${apiBase}/api/payments/create-intent`;

      const intentBody = isBatch
        ? { bookingIds: bookings.map((b) => b._id), currency: "usd" }
        : { bookingId: bookings[0]._id, currency: "usd" };

      const intentRes = await fetch(intentUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(intentBody),
      });

      const intentData = await intentRes.json().catch(() => ({}));
      if (!intentRes.ok || !intentData?.clientSecret) {
        throw new Error(intentData?.message || "Failed to initialize payment.");
      }

      const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
        elements,
        clientSecret: intentData.clientSecret,
        redirect: "if_required",
      });

      if (confirmError) {
        throw new Error(confirmError.message || "Payment failed.");
      }

      if (paymentIntent?.status !== "succeeded") {
        throw new Error("Payment did not complete. Please try again.");
      }

      const confirmUrl = isBatch
        ? `${apiBase}/api/payments/confirm-batch`
        : `${apiBase}/api/payments/confirm`;

      const confirmBody = isBatch
        ? {
            bookingIds: bookings.map((b) => b._id),
            paymentIntentId: paymentIntent.id,
            currency: "usd",
          }
        : {
            bookingId: bookings[0]._id,
            paymentIntentId: paymentIntent.id,
            currency: "usd",
          };

      const confirmRes = await fetch(confirmUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(confirmBody),
      });

      const confirmData = await confirmRes.json().catch(() => ({}));
      if (!confirmRes.ok) {
        throw new Error(confirmData?.message || "Failed to finalize booking.");
      }

      setIsComplete(true);
      setTimeout(() => {
        onSuccess?.(confirmData);
      }, 650);
    } catch (err) {
      setErrorMsg(err?.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="aurora-card space-y-2.5 p-3.5">
        <div className="relative z-10 flex items-center justify-between text-xs uppercase tracking-wider text-slate-600 dark:text-slate-400">
          <span className="flex items-center gap-1.5 font-semibold">
            <Ticket className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
            {bookings.length > 1
              ? `${bookings.length} Selected Bookings`
              : "Booking Summary"}
          </span>
          <span className="font-mono">Qty: {totalQty}</span>
        </div>

        <div className="relative z-10 max-h-24 space-y-1.5 overflow-y-auto pr-1">
          {bookings.map((b) => (
            <div
              key={b._id}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900 dark:text-slate-100">
                  {b.ticketTitle}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {b.fromLocation} → {b.toLocation} · {b.bookingQuantity}x
                </p>
              </div>
              <span className="shrink-0 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                {formatUSD(b.totalPrice)}
              </span>
            </div>
          ))}
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-slate-900/10 pt-2.5 dark:border-slate-800">
          <span className="text-sm text-slate-700 dark:text-slate-300">
            Total Payable (USD)
          </span>
          <span className="text-gradient-aurora text-lg font-black">
            {formatUSD(totalAmount)}
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-900/10 bg-white/80 p-3.5 dark:border-slate-800 dark:bg-slate-950/75">
        <PaymentElement
          options={{
            layout: "tabs",
            paymentMethodOrder: ["card"],
            wallets: { applePay: "never", googlePay: "never", link: "never" },
            fields: {
              billingDetails: {
                address: { postalCode: "auto" },
              },
            },
          }}
        />
      </div>

      <AnimatePresence>
        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-700 dark:bg-rose-950/50 dark:text-rose-200"
          >
            {errorMsg}
          </motion.div>
        )}

        {isComplete && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Payment confirmed in USD! Updating your tickets...
          </motion.div>
        )}
      </AnimatePresence>

      <div className="sticky bottom-0 -mx-5 -mb-5 mt-2 flex items-center justify-between gap-3 border-t border-slate-900/10 bg-white/95 px-5 py-3.5 backdrop-blur-xl dark:border-slate-800/90 dark:bg-[#070b14]/95">
        <span className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400" />
          Stripe Card · USD
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-xl border border-slate-900/15 px-3.5 py-2 text-sm font-medium text-slate-800 transition hover:bg-slate-900/5 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Cancel
          </button>

          <motion.button
            type="submit"
            whileTap={{ scale: 0.97 }}
            disabled={!stripe || submitting || isComplete}
            className="premium-btn inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm disabled:opacity-50"
          >
            <Lock className="h-4 w-4" />
            {submitting ? "Processing..." : `Pay ${formatUSD(totalAmount)}`}
          </motion.button>
        </div>
      </div>
    </form>
  );
}

export default function StripePayModal({
  booking,
  bookings: bookingsProp,
  token,
  onSuccess,
  onClose,
}) {
  const modalRef = useRef(null);

  const bookings = useMemo(() => {
    if (Array.isArray(bookingsProp) && bookingsProp.length > 0) {
      return bookingsProp;
    }
    return booking ? [booking] : [];
  }, [booking, bookingsProp]);

  const bookingIds = useMemo(
    () => bookings.map((b) => b._id).filter(Boolean),
    [bookings]
  );
  const bookingIdsKey = bookingIds.join(",");

  const [authToken, setAuthToken] = useState(token || "");
  const [clientSecret, setClientSecret] = useState("");
  const [initError, setInitError] = useState("");

  useEffect(() => {
    setAuthToken(token || getStoredToken());
  }, [token]);

  const totalAmount = useMemo(
    () => bookings.reduce((sum, b) => sum + Number(b.totalPrice || 0), 0),
    [bookings]
  );

  useEffect(() => {
    if (!bookingIds.length) return;

    if (!publishableKey || !stripePromise) {
      setInitError(
        "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is missing in .env.local"
      );
      return;
    }

    if (!authToken) {
      setInitError("Session token missing. Please log in again.");
      return;
    }

    let active = true;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const prepareIntent = async () => {
      setInitError("");
      setClientSecret("");

      try {
        const apiBase =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
        const isBatch = bookingIds.length > 1;

        const res = await fetch(
          `${apiBase}/api/payments/${
            isBatch ? "create-batch-intent" : "create-intent"
          }`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${authToken}`,
            },
            body: JSON.stringify(
              isBatch
                ? { bookingIds, currency: "usd" }
                : { bookingId: bookingIds[0], currency: "usd" }
            ),
            signal: controller.signal,
          }
        );

        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.clientSecret) {
          throw new Error(
            data?.message || `Checkout init failed (${res.status})`
          );
        }

        if (active) setClientSecret(data.clientSecret);
      } catch (err) {
        if (!active) return;
        if (err?.name === "AbortError") {
          setInitError("Request timed out. Check if backend server is running.");
        } else {
          setInitError(err?.message || "Payment setup failed.");
        }
      } finally {
        clearTimeout(timeoutId);
      }
    };

    prepareIntent();
    return () => {
      active = false;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [bookingIdsKey, authToken]);

  const handleMouseMove = (e) => {
    const el = modalRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  if (!bookings.length) return null;

  const elementsOptions = clientSecret
    ? {
        clientSecret,
        appearance: {
          theme: "night",
          variables: {
            colorPrimary: "#a855f7",
            colorBackground: "#090d16",
            colorText: "#f8fafc",
            colorDanger: "#fb7185",
            borderRadius: "12px",
            spacingUnit: "3px",
            fontFamily: "Inter, system-ui, sans-serif",
          },
        },
      }
    : undefined;

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[999] flex items-center justify-center bg-black/75 p-3 backdrop-blur-md sm:p-4"
        >
          <motion.div
            ref={modalRef}
            onMouseMove={handleMouseMove}
            initial={{ opacity: 0, y: 26, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className={cn(
              "aurora-card max-h-[90vh] w-full max-w-md overflow-y-auto bg-white/95 p-5 text-slate-900 shadow-2xl dark:bg-[#070b14]/95 dark:text-slate-100"
            )}
          >
            <div className="relative z-10 mb-4 flex items-center justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-violet-600 dark:text-fuchsia-300">
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                  Encrypted Checkout · USD
                </div>
                <h2 className="text-base font-extrabold">Complete Payment</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Total: {formatUSD(totalAmount)} · Card checkout
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-white"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative z-10">
              {initError ? (
                <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-700 dark:bg-rose-950/50 dark:text-rose-200">
                  {initError}
                </div>
              ) : !clientSecret ? (
                <div className="flex flex-col items-center justify-center gap-3 py-12 text-sm text-slate-500 dark:text-slate-400">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-fuchsia-500 border-t-transparent" />
                  <span>Loading secure checkout form...</span>
                </div>
              ) : (
                <Elements stripe={stripePromise} options={elementsOptions}>
                  <CheckoutForm
                    bookings={bookings}
                    authToken={authToken}
                    onSuccess={onSuccess}
                    onClose={onClose}
                  />
                </Elements>
              )}
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </MotionConfig>
  );
}