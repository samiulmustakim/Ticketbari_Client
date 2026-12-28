import Link from "next/link";
import { Compass } from "lucide-react";

const POPULAR_ROUTES = [
  { from: "Dhaka", to: "Cox's Bazar", mode: "Bus & Flight", fare: "From $28" },
  { from: "Dhaka", to: "Chattogram", mode: "Train & Bus", fare: "From $14" },
  { from: "Dhaka", to: "Sylhet", mode: "Train & Air", fare: "From $18" },
  { from: "Dhaka", to: "Barishal", mode: "Launch", fare: "From $12" },
];

export default function PopularRoutes() {
  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-teal-600">Trending Corridors</p>
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Popular Routes</h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {POPULAR_ROUTES.map((route) => (
          <Link
            key={`${route.from}-${route.to}`}
            href={`/tickets?from=${encodeURIComponent(route.from)}&to=${encodeURIComponent(route.to)}`}
            className="glass-panel rounded-3xl p-6 flex flex-col justify-between gap-4 hover:-translate-y-1 transition"
          >
            <div className="flex items-center justify-between">
              <Compass className="w-5 h-5 text-teal-600" />
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-600/10 text-teal-700 dark:text-teal-300">
                {route.mode}
              </span>
            </div>
            <div>
              <h3 className="text-lg font-bold">
                {route.from} → {route.to}
              </h3>
              <p className="text-sm text-slate-500 mt-1">{route.fare}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}