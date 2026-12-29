"use client";

import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { Compass, ArrowRight } from "lucide-react";

const POPULAR_ROUTES = [
  { from: "Dhaka", to: "Cox's Bazar", mode: "Bus & Flight", fare: "From $28" },
  { from: "Dhaka", to: "Chattogram", mode: "Train & Bus", fare: "From $14" },
  { from: "Dhaka", to: "Sylhet", mode: "Train & Air", fare: "From $18" },
  { from: "Dhaka", to: "Barishal", mode: "Launch", fare: "From $12" },
];

export default function PopularRoutes() {
  return (
    <MotionConfig reducedMotion="user">
      <section className="space-y-6">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-teal-600 dark:text-teal-300">
            Trending Corridors
          </p>
          <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white md:text-3xl">
            Popular <span className="text-gradient-aurora">Routes</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {POPULAR_ROUTES.map((route, idx) => (
            <motion.div
              key={`${route.from}-${route.to}`}
              initial={{ opacity: 0, x: idx % 2 === 0 ? -36 : 36 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <Link
                href={`/tickets?from=${encodeURIComponent(route.from)}&to=${encodeURIComponent(route.to)}`}
                className="aurora-card group relative flex h-full flex-col justify-between gap-5 overflow-hidden rounded-3xl p-6 transition hover:-translate-y-1.5"
              >
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-fuchsia-500 via-violet-500 to-teal-400 transition-transform duration-500 group-hover:scale-x-100" />

                <div className="relative z-10 flex items-center justify-between">
                  <motion.div
                    whileHover={{ rotate: 90 }}
                    transition={{ type: "spring", stiffness: 300, damping: 18 }}
                    className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-600 dark:bg-fuchsia-500/15 dark:text-fuchsia-300"
                  >
                    <Compass className="h-5 w-5" />
                  </motion.div>
                  <span className="rounded-full border border-teal-400/30 bg-teal-500/10 px-3 py-1 text-xs font-bold text-teal-700 dark:text-teal-300">
                    {route.mode}
                  </span>
                </div>

                <div className="relative z-10 space-y-2">
                  <h3 className="flex items-center gap-2 text-lg font-black text-slate-900 dark:text-white">
                    <span>{route.from}</span>
                    <ArrowRight className="h-4 w-4 text-fuchsia-500 transition-transform duration-300 group-hover:translate-x-2" />
                    <span>{route.to}</span>
                  </h3>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      {route.fare}
                    </span>
                    <span className="text-xs font-bold text-violet-600 opacity-0 transition-opacity group-hover:opacity-100 dark:text-fuchsia-300">
                      Book →
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
    </MotionConfig>
  );
}