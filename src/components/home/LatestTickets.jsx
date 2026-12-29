"use client";

import { useEffect, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import { LayoutGrid, Repeat } from "lucide-react";
import api from "@/lib/api";
import TicketCard from "@/components/TicketCard";

export default function LatestTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState("stream"); // "stream" | "grid"

  useEffect(() => {
    api
      .get("/api/tickets/latest")
      .then((res) => setTickets((res.data.tickets || []).slice(0, 8)))
      .catch(() => setTickets([]))
      .finally(() => setLoading(false));
  }, []);

  const loopItems = tickets.length > 0 ? [...tickets, ...tickets] : [];

  return (
    <MotionConfig reducedMotion="user">
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-amber-500 dark:text-amber-300">
              Fresh Departures
            </p>
            <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white md:text-3xl">
              Latest <span className="text-gradient-aurora">Tickets</span>
            </h2>
          </div>

          {tickets.length > 0 && (
            <div className="aurora-card inline-flex rounded-2xl p-1">
              <button
                type="button"
                onClick={() => setMode("stream")}
                className={`relative z-10 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                  mode === "stream"
                    ? "bg-gradient-to-r from-fuchsia-600 to-violet-600 text-white"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <Repeat className="h-3.5 w-3.5" /> Live Stream
              </button>
              <button
                type="button"
                onClick={() => setMode("grid")}
                className={`relative z-10 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                  mode === "grid"
                    ? "bg-gradient-to-r from-fuchsia-600 to-violet-600 text-white"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" /> Grid
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-fuchsia-500 border-t-transparent" />
          </div>
        ) : tickets.length === 0 ? (
          <div className="aurora-card rounded-3xl p-10 text-center text-slate-500 dark:text-slate-400">
            Approved tickets will appear here once vendors add them and Admin approves.
          </div>
        ) : mode === "grid" ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {tickets.map((ticket, idx) => (
              <motion.div
                key={ticket._id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
              >
                <TicketCard ticket={ticket} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="group relative overflow-hidden rounded-[2rem] py-2">
            <motion.div
              className="flex w-max gap-5 group-hover:[animation-play-state:paused]"
              animate={{ x: ["0%", "-50%"] }}
              transition={{ duration: 34, repeat: Infinity, ease: "linear" }}
            >
              {loopItems.map((ticket, idx) => (
                <div
                  key={`${ticket._id}-${idx}`}
                  className="w-[300px] shrink-0 sm:w-[330px]"
                >
                  <TicketCard ticket={ticket} />
                </div>
              ))}
            </motion.div>
          </div>
        )}
      </section>
    </MotionConfig>
  );
}