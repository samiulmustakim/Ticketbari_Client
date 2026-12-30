"use client";

import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import api from "@/lib/api";

function formatUSD(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
}

function RevenueStatCard({ label, value, highlight, index }) {
  const ref = useRef(null);
  const handleMouseMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      className="aurora-card bg-white/95 p-6 dark:bg-slate-950/80"
    >
      <p className="relative z-10 text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-400">
        {label}
      </p>
      <p
        className={
          highlight
            ? "text-gradient-aurora relative z-10 mt-1 text-3xl font-black"
            : "relative z-10 mt-1 text-3xl font-black text-slate-900 dark:text-white"
        }
      >
        {value}
      </p>
    </motion.div>
  );
}

export default function VendorRevenuePage() {
  const [stats, setStats] = useState({
    totalTicketsAdded: 0,
    totalTicketsSold: 0,
    totalRevenue: 0,
    chartData: [],
  });
  const [loading, setLoading] = useState(true);
  const chartRef = useRef(null);

  const handleChartMouseMove = (e) => {
    const el = chartRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  useEffect(() => {
    let active = true;

    api
      .get("/api/bookings/vendor/revenue")
      .then((res) => {
        if (!active) return;
        const payload = res?.data?.data || res?.data || {};
        const totalRevenue = Number(payload.totalRevenue || 0);
        const totalTicketsSold = Number(payload.totalTicketsSold || 0);
        const totalTicketsAdded = Number(payload.totalTicketsAdded || 0);

        const rawChart = Array.isArray(payload.chartData)
          ? payload.chartData
          : [
              { name: "Tickets Added", value: totalTicketsAdded },
              { name: "Tickets Sold", value: totalTicketsSold },
              { name: "Revenue", value: totalRevenue },
            ];

        setStats({
          totalTicketsAdded,
          totalTicketsSold,
          totalRevenue,
          chartData: rawChart,
        });
      })
      .catch(() => {
        if (!active) return;
        setStats({
          totalTicketsAdded: 0,
          totalTicketsSold: 0,
          totalRevenue: 0,
          chartData: [],
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-violet-700 dark:text-fuchsia-300">
            Analytics
          </p>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white md:text-3xl">
            Revenue <span className="text-gradient-aurora">Overview</span>
          </h1>
        </motion.div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <RevenueStatCard
            label="Total Revenue"
            value={formatUSD(stats.totalRevenue)}
            highlight
            index={0}
          />
          <RevenueStatCard
            label="Tickets Sold"
            value={stats.totalTicketsSold}
            index={1}
          />
          <RevenueStatCard
            label="Tickets Added"
            value={stats.totalTicketsAdded}
            index={2}
          />
        </div>

        <div
          ref={chartRef}
          onMouseMove={handleChartMouseMove}
          className="aurora-card h-80 bg-white/95 p-6 dark:bg-slate-950/80"
        >
          {loading ? (
            <div className="flex h-full items-center justify-center">
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-fuchsia-500 border-t-transparent" />
            </div>
          ) : (
            <div className="relative z-10 h-full w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.chartData}>
                  <defs>
                    <linearGradient
                      id="auroraBarGrad"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#d946ef" />
                      <stop offset="55%" stopColor="#7c3aed" />
                      <stop offset="100%" stopColor="#14b8a6" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(148, 163, 184, 0.25)"
                  />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    formatter={(val, name) =>
                      name === "Revenue" ? [formatUSD(val), name] : [val, name]
                    }
                    contentStyle={{
                      borderRadius: "16px",
                      border: "1px solid rgba(168, 85, 247, 0.35)",
                      background: "rgba(11, 6, 26, 0.92)",
                      color: "#f8fafc",
                    }}
                  />
                  <Bar
                    dataKey="value"
                    fill="url(#auroraBarGrad)"
                    radius={[10, 10, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </MotionConfig>
  );
}