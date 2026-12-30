"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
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

function formatUSD(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
}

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
  const tableRef = useRef(null);

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  const handleMouseMove = (e) => {
    const el = tableRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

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
      <div className="flex min-h-[60vh] items-center justify-center gap-2 text-slate-500 dark:text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin text-fuchsia-500" />
        <span className="text-sm font-semibold">
          Loading transaction history...
        </span>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <section className="mx-auto max-w-6xl space-y-6 px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
        >
          <div className="space-y-1">
            <Link
              href="/dashboard/user/bookings"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-600 hover:underline dark:text-fuchsia-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to My Booked Tickets
            </Link>
            <h1 className="flex items-center gap-2.5 text-3xl font-black tracking-tight text-slate-900 dark:text-white">
              <Receipt className="h-7 w-7 text-violet-600 dark:text-fuchsia-400" />
              <span>
                Transaction <span className="text-gradient-aurora">History</span>
              </span>
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              All completed Stripe payments for your TicketBari bookings.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setReloadTick((n) => n + 1)}
              className="aurora-card inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-sm font-bold text-slate-800 transition dark:text-slate-200"
            >
              <RefreshCw className="relative z-10 h-4 w-4 text-violet-600 dark:text-fuchsia-300" />
              <span className="relative z-10">Reload</span>
            </motion.button>
            <div className="aurora-card rounded-2xl px-5 py-3 text-right">
              <p className="relative z-10 text-xs text-slate-500 dark:text-slate-400">
                Total Paid
              </p>
              <p className="text-gradient-aurora relative z-10 text-2xl font-black">
                {formatUSD(totalSpent)}
              </p>
            </div>
          </div>
        </motion.div>

        <div className="relative max-w-md">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-violet-500 dark:text-fuchsia-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by Transaction ID or Ticket Title..."
            className="w-full rounded-2xl border border-slate-900/15 bg-white/85 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/25 dark:border-white/15 dark:bg-slate-950/75 dark:text-white dark:focus:border-fuchsia-400"
          />
        </div>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 text-sm font-semibold text-rose-600 dark:text-rose-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {filtered.length === 0 ? (
          <div className="aurora-card space-y-3 p-10 text-center">
            <p className="relative z-10 font-semibold text-slate-700 dark:text-slate-300">
              No Stripe transactions found yet.
            </p>
            <Link
              href="/dashboard/user/bookings"
              className="premium-btn relative z-10 inline-block rounded-2xl px-5 py-2.5 text-sm font-bold"
            >
              Go to My Booked Tickets
            </Link>
          </div>
        ) : (
          <div
            ref={tableRef}
            onMouseMove={handleMouseMove}
            className="aurora-card overflow-hidden"
          >
            <div className="relative z-10 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-900/10 bg-slate-900/[0.03] text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                    <th className="px-5 py-3.5">Transaction ID</th>
                    <th className="px-5 py-3.5">Ticket Title</th>
                    <th className="px-5 py-3.5">Amount</th>
                    <th className="px-5 py-3.5">Payment Date</th>
                    <th className="px-5 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/10 dark:divide-white/10">
                  {filtered.map((tx, idx) => (
                    <motion.tr
                      key={tx._id}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{
                        duration: 0.3,
                        delay: Math.min(idx * 0.04, 0.25),
                      }}
                      className="transition-colors hover:bg-violet-500/[0.05] dark:hover:bg-fuchsia-500/[0.06]"
                    >
                      <td className="px-5 py-3.5 font-mono text-xs font-bold text-violet-700 dark:text-fuchsia-300">
                        {tx.transactionId}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                        {tx.ticketTitle}
                      </td>
                      <td className="px-5 py-3.5 font-extrabold text-slate-900 dark:text-white">
                        {formatUSD(tx.amount)}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                        {formatPaymentDate(tx.paymentDate)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {tx.status}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </MotionConfig>
  );
}