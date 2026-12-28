"use client";

import Link from "next/link";
import { MapPin, Clock, Sparkles, ArrowUpRight } from "lucide-react";

function formatDeparture(value) {
  if (!value) return "";
  const str = String(value);
  return str.includes("T") ? str.replace("T", " ").slice(0, 16) + " UTC" : str;
}

export default function TicketCard({ ticket, showRoute = false, showDeparture = false }) {
  const perks = Array.isArray(ticket.perks) ? ticket.perks.slice(0, 3) : [];

  return (
    <article className="glass-panel rounded-3xl overflow-hidden flex flex-col h-full transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-teal-900/10">
      <div className="relative h-48 w-full overflow-hidden bg-slate-200 dark:bg-slate-800 shrink-0">
        <img
          src={ticket.image || "https://i.ibb.co/4pDNDk1/avatar.png"}
          alt={ticket.title}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
        />
        <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-slate-950/75 text-white backdrop-blur-md">
          {ticket.transportType}
        </span>
        <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold bg-teal-600 text-white shadow">
          ${ticket.price} / unit
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <h3 className="text-lg font-bold tracking-tight line-clamp-1">{ticket.title}</h3>

          {showRoute && (
            <p className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300 font-medium">
              <MapPin className="w-4 h-4 text-teal-600 shrink-0" />
              <span className="truncate">
                {ticket.fromLocation} → {ticket.toLocation}
              </span>
            </p>
          )}

          {showDeparture && ticket.departureDateTime && (
            <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>{formatDeparture(ticket.departureDateTime)}</span>
            </p>
          )}

          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1">
            <span>
              Available:{" "}
              <strong className="text-slate-900 dark:text-white">{ticket.quantity}</strong>
            </span>
            <span className="inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-teal-500" />
              {perks.length ? perks.join(" • ") : "Standard"}
            </span>
          </div>
        </div>

        <Link
          href={`/tickets/${ticket._id}`}
          className="premium-btn w-full py-2.5 px-4 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2"
        >
          <span>See details</span>
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>
    </article>
  );
}