"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Receipt,
  Loader2,
  AlertCircle,
  ArrowLeft,
  Search,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

function formatPaymentDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function TransactionHistoryPage() {
  const router = useRouter();
  const { user, token, loading: authLoading } = useAuth();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (authLoading || !user?.email) return;
    let active = true;

    async function loadTransactions() {
      setLoading(true);
      setError("");

      try {
        const activeToken =
          token ||
          (typeof window !== "undefined"
            ? localStorage.getItem("ticketbari_token")
            : null);

        const headers = {
          ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {}),
        };

        const endpoints = [
          `${API_BASE}/api/payments/transactions`,
          `${API_BASE}/api/payments/history?email=${encodeURIComponent(user.email)}`,
          `${API_BASE}/api/payments/user?email=${encodeURIComponent(user.email)}`,
          `${API_BASE}/api/bookings/user?email=${encodeURIComponent(user.email)}`,
        ];

        let list = [];
        let matchedAny = false;

        for (const url of endpoints) {
          const res = await fetch(url, {
            credentials: "include",
            headers,
            cache: "no-store",
          });
          if (!res.ok) continue;

          matchedAny = true;
          const data = await res.json().catch(() => null);
          const raw = Array.isArray(data)
            ? data
            : data?.transactions ||
              data?.payments ||
              data?.bookings ||
              data?.data ||
              [];

          if (url.includes("/bookings/")) {
            list = raw.filter(
              (b) => String(b.status || "").toLowerCase() === "paid"
            );
          } else {
            list = raw;
          }
          break;
        }

        if (!matchedAny) {
          throw new Error("Could not reach transactions API endpoint.");
        }

        const normalized = list.map((tx, idx) => {
          const ticketObj = tx.ticket || tx.ticketId || {};
          return {
            _id: tx._id || tx.id || `tx_${idx}`,
            transactionId:
              tx.transactionId ||
              tx.paymentIntentId ||
              tx.stripeSessionId ||
              tx.txId ||
              `TXN-${String(idx + 1).padStart(4, "0")}`,
            amount: Number(tx.amount ?? tx.totalPrice ?? tx.price ?? 0),
            ticketTitle:
              tx.ticketTitle ||
              ticketObj.title ||
              tx.title ||
              "TicketBari Booking",
            paymentDate:
              tx.paidAt ||
              tx.paymentDate ||
              tx.createdAt ||
              tx.updatedAt ||
              null,
            status: String(tx.status || "paid").toLowerCase(),
          };
        });

        if (active) setTransactions(normalized);
      } catch (err) {
        if (active) {
          setError(err?.message || "Failed to load transaction history.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTransactions();
    return () => {
      active = false;
    };
  }, [authLoading, user?.email, token, reloadTick]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return transactions;
    return transactions.filter(
      (t) =>
        String(t.transactionId).toLowerCase().includes(q) ||
        String(t.ticketTitle).toLowerCase().includes(q)
    );
  }, [transactions, query]);

  const totalSpent = useMemo(
    () => filtered.reduce((sum, item) => sum + Number(item.amount || 0), 0),
    [filtered]
  );

  if (authLoading || loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center gap-2 text-slate-500">
        <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
        <span className="text-sm font-medium">
          Loading transaction history...
        </span>
      </div>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-4 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/dashboard/user/bookings"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-600 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to My Booked Tickets
          </Link>
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            <Receipt className="w-7 h-7 text-teal-600" />
            <span>Transaction History</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            All completed Stripe payments for your TicketBari bookings.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setReloadTick((n) => n + 1)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <RefreshCw className="w-4 h-4" /> Reload
          </button>
          <div className="glass-panel rounded-2xl px-5 py-3 border border-white/10 text-right">
            <p className="text-xs text-slate-500">Total Paid</p>
            <p className="text-2xl font-extrabold text-teal-600">
              ৳{totalSpent}
            </p>
          </div>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by Transaction ID or Ticket Title..."
          className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
        />
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 text-center space-y-3">
          <p className="font-semibold">No Stripe transactions found yet.</p>
          <Link
            href="/dashboard/user/bookings"
            className="inline-block premium-btn px-5 py-2.5 rounded-2xl text-sm font-bold"
          >
            Go to My Booked Tickets
          </Link>
        </div>
      ) : (
        <div className="glass-panel rounded-3xl overflow-hidden border border-white/10 shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/70">
                  <th className="py-3.5 px-5 font-bold">Transaction ID</th>
                  <th className="py-3.5 px-5 font-bold">Ticket Title</th>
                  <th className="py-3.5 px-5 font-bold">Amount</th>
                  <th className="py-3.5 px-5 font-bold">Payment Date</th>
                  <th className="py-3.5 px-5 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/80">
                {filtered.map((tx) => (
                  <tr
                    key={tx._id}
                    className="hover:bg-teal-500/5 transition-colors"
                  >
                    <td className="py-3.5 px-5 font-mono text-xs font-semibold text-teal-700 dark:text-teal-300">
                      {tx.transactionId}
                    </td>
                    <td className="py-3.5 px-5 font-semibold">
                      {tx.ticketTitle}
                    </td>
                    <td className="py-3.5 px-5 font-extrabold">
                      ৳{tx.amount}
                    </td>
                    <td className="py-3.5 px-5 text-slate-600 dark:text-slate-300">
                      {formatPaymentDate(tx.paymentDate)}
                    </td>
                    <td className="py-3.5 px-5">
                      <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-600">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}