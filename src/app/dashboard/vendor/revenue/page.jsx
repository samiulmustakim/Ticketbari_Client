"use client";

import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import api from "@/lib/api";
import DashboardShell from "@/components/DashboardShell";

export default function VendorRevenuePage() {
  const [stats, setStats] = useState({
    totalTicketsAdded: 0,
    totalTicketsSold: 0,
    totalRevenue: 0,
    chartData: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/api/bookings/vendor/revenue")
      .then((res) => setStats(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell requiredRole="vendor">
      <div className="space-y-6">
        <h1 className="text-2xl md:text-3xl font-extrabold">Revenue Overview</h1>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="glass-panel rounded-3xl p-6">
            <p className="text-xs uppercase text-slate-500 font-bold">Total Revenue</p>
            <p className="text-3xl font-extrabold text-teal-600 mt-1">${stats.totalRevenue}</p>
          </div>
          <div className="glass-panel rounded-3xl p-6">
            <p className="text-xs uppercase text-slate-500 font-bold">Tickets Sold</p>
            <p className="text-3xl font-extrabold mt-1">{stats.totalTicketsSold}</p>
          </div>
          <div className="glass-panel rounded-3xl p-6">
            <p className="text-xs uppercase text-slate-500 font-bold">Tickets Added</p>
            <p className="text-3xl font-extrabold mt-1">{stats.totalTicketsAdded}</p>
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-6 h-80">
          {loading ? (
            <div className="h-full flex items-center justify-center">
              <div className="w-9 h-9 rounded-full border-4 border-teal-600 border-t-transparent animate-spin" />
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.chartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#0d9488" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}