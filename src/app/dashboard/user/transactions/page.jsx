"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import DashboardShell from "@/components/DashboardShell";

export default function TransactionHistoryPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/api/payments/transactions")
      .then((res) => setTransactions(res.data.transactions || []))
      .catch(() => setTransactions([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell requiredRole="user">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold">Transaction History</h1>
          <p className="text-sm text-slate-500">All completed Stripe ticket payments.</p>
        </div>

        <div className="glass-panel rounded-3xl overflow-x-auto">
          {loading ? (
            <div className="flex justify-center py-14">
              <div className="w-9 h-9 rounded-full border-4 border-teal-600 border-t-transparent animate-spin" />
            </div>
          ) : transactions.length === 0 ? (
            <div className="p-10 text-center text-slate-500">No transactions yet.</div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-3.5 px-4">Transaction ID</th>
                  <th className="py-3.5 px-4">Ticket Title</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Payment Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                {transactions.map((t) => (
                  <tr key={t._id}>
                    <td className="py-3.5 px-4 font-mono text-xs">{t.transactionId}</td>
                    <td className="py-3.5 px-4 font-medium">{t.ticketTitle}</td>
                    <td className="py-3.5 px-4 font-bold text-teal-600">${t.amount}</td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {new Date(t.paymentDate).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}