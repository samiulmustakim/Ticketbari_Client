"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import TicketCard from "@/components/TicketCard";

export default function LatestTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/api/tickets/latest")
      .then((res) => setTickets((res.data.tickets || []).slice(0, 8)))
      .catch(() => setTickets([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-amber-600">Fresh Departures</p>
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Latest Tickets</h2>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-10 h-10 rounded-full border-4 border-teal-600 border-t-transparent animate-spin" />
        </div>
      ) : tickets.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 text-center text-slate-500">
          Approved tickets will appear here once vendors add them and Admin approves.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {tickets.map((ticket) => (
            <TicketCard key={ticket._id} ticket={ticket} />
          ))}
        </div>
      )}
    </section>
  );
}