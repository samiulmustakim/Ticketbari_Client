"use client";

import React, { useEffect, useMemo, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { X, Lock, ShieldCheck, Ticket, CheckCircle2 } from "lucide-react";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "";
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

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
        ? { bookingIds: bookings.map((b) => b._id) }
        : { bookingId: bookings[0]._id };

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
          }
        : {
            bookingId: bookings[0]._id,
            paymentIntentId: paymentIntent.id,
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
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between text-xs uppercase tracking-wider text-slate-400">
          <span className="flex items-center gap-1.5">
            <Ticket className="w-3.5 h-3.5 text-emerald-400" />
            {bookings.length > 1
              ? `${bookings.length} Selected Bookings`
              : "Booking Summary"}
          </span>
          <span>Qty: {totalQty}</span>
        </div>

        <div className="max-h-24 overflow-y-auto space-y-1.5 pr-1">
          {bookings.map((b) => (
            <div
              key={b._id}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <div className="min-w-0">
                <p className="font-semibold text-slate-100 truncate">
                  {b.ticketTitle}
                </p>
                <p className="text-xs text-slate-400">
                  {b.fromLocation} → {b.toLocation} · {b.bookingQuantity}x
                </p>
              </div>
              <span className="font-semibold text-emerald-400 shrink-0">
                ৳{Number(b.totalPrice || 0).toLocaleString()}
              </span>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-800 pt-2.5 flex items-center justify-between">
          <span className="text-sm text-slate-300">Total Payable</span>
          <span className="text-lg font-bold text-emerald-400">
            ৳{totalAmount.toLocaleString()}
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5">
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

      {errorMsg && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-3.5 py-2.5 text-sm text-rose-200">
          {errorMsg}
        </div>
      )}

      {isComplete && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/50 px-3.5 py-2.5 text-sm text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          Payment confirmed! Updating your tickets...
        </div>
      )}

      <div className="sticky bottom-0 -mx-5 -mb-5 mt-2 flex items-center justify-between gap-3 border-t border-slate-800/90 bg-[#070b14]/95 px-5 py-3.5 backdrop-blur">
        <span className="flex items-center gap-1.5 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          Stripe Card
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="px-3.5 py-2 rounded-xl border border-slate-700 text-sm font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={!stripe || submitting || isComplete}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold disabled:opacity-50"
          >
            <Lock className="w-4 h-4" />
            {submitting
              ? "Processing..."
              : `Pay ৳${totalAmount.toLocaleString()}`}
          </button>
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
              isBatch ? { bookingIds } : { bookingId: bookingIds[0] }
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

  if (!bookings.length) return null;

  const elementsOptions = clientSecret
    ? {
        clientSecret,
        appearance: {
          theme: "night",
          variables: {
            colorPrimary: "#10b981",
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
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4">
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-800 bg-[#070b14] p-5 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold">Complete Payment</h2>
            <p className="text-xs text-slate-400">
              Total: ৳{totalAmount.toLocaleString()} · Card checkout
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {initError ? (
          <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 p-4 text-sm text-rose-200">
            {initError}
          </div>
        ) : !clientSecret ? (
          <div className="py-12 text-center text-sm text-slate-400">
            Loading secure checkout form...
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
    </div>
  );
}