"use client";

import { useEffect, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { X, Lock } from "lucide-react";
import api from "@/lib/api";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "");

function CheckoutForm({ booking, onClose, onSuccess }) {
  const stripe = useStripe();
  const elements = useElements();
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  const handlePay = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setPaying(true);
    setError("");

    const { error: stripeErr, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: "if_required",
    });

    if (stripeErr) {
      setError(stripeErr.message || "Payment failed.");
      setPaying(false);
      return;
    }

    try {
      await api.post("/api/payments/confirm", {
        bookingId: booking._id,
        transactionId: paymentIntent?.id || `txn_${Date.now()}`,
      });
      onSuccess();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to record payment.");
    } finally {
      setPaying(false);
    }
  };

  return (
    <form onSubmit={handlePay} className="space-y-5">
      <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-900 text-sm flex items-center justify-between">
        <span className="font-medium truncate pr-3">{booking.ticketTitle}</span>
        <span className="font-extrabold text-teal-600 shrink-0">${booking.totalPrice}</span>
      </div>

      <PaymentElement />

      {error && <p className="text-sm text-rose-600 font-medium">{error}</p>}

      <button
        type="submit"
        disabled={!stripe || paying}
        className="premium-btn w-full py-3 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-60"
      >
        <Lock className="w-4 h-4" />
        <span>{paying ? "Processing..." : `Pay $${booking.totalPrice}`}</span>
      </button>
    </form>
  );
}

export default function StripePayModal({ booking, onClose, onSuccess }) {
  const [clientSecret, setClientSecret] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .post("/api/payments/create-intent", { bookingId: booking._id })
      .then((res) => setClientSecret(res.data.clientSecret))
      .catch((err) =>
        setError(err?.response?.data?.message || "Could not initialize Stripe checkout.")
      );
  }, [booking._id]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="glass-panel rounded-3xl p-6 md:p-8 w-full max-w-md space-y-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Stripe Checkout</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-200/60 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error ? (
          <p className="text-sm text-rose-600">{error}</p>
        ) : !clientSecret ? (
          <div className="flex justify-center py-10">
            <div className="w-8 h-8 rounded-full border-4 border-teal-600 border-t-transparent animate-spin" />
          </div>
        ) : (
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <CheckoutForm booking={booking} onClose={onClose} onSuccess={onSuccess} />
          </Elements>
        )}
      </div>
    </div>
  );
}