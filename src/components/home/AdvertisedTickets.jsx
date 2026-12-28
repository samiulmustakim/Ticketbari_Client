"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import TicketCard from "@/components/TicketCard";

export default function AdvertisedTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/api/tickets/advertised")
      .then((res) => setTickets((res.data.tickets || []).slice(0, 6)))
      .catch(() => setTickets([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-teal-600">Featured Picks</p>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Advertisement</h2>
        </div>
        <Link href="/tickets" className="text-sm font-semibold text-teal-600 hover:underline">
          View all tickets →
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-10 h-10 rounded-full border-4 border-teal-600 border-t-transparent animate-spin" />
        </div>
      ) : tickets.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 text-center text-slate-500">
          No advertised tickets right now. Admin can advertise up to 6 approved tickets.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tickets.map((ticket) => (
            <TicketCard key={ticket._id} ticket={ticket} />
          ))}
        </div>
      )}
    </section>
  );
}