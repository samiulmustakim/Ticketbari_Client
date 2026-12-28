"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import api from "@/lib/api";
import TicketCard from "@/components/TicketCard";

function AllTicketsContent() {
  const searchParams = useSearchParams();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [from, setFrom] = useState(searchParams.get("from") || "");
  const [to, setTo] = useState(searchParams.get("to") || "");
  const [type, setType] = useState("All");
  const [sort, setSort] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchTickets = async (targetPage = page) => {
    setLoading(true);
    try {
      const { data } = await api.get("/api/tickets", {
        params: { from, to, type, sort, page: targetPage, limit: 6 },
      });
      setTickets(data.tickets || []);
      setTotalPages(data.pagination?.totalPages || 1);
    } catch {
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, sort, page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchTickets(1);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-600">Verified Listings</p>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">All Tickets</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Browse admin-approved bus, train, launch &amp; flight tickets.
        </p>
      </div>

      {/* Search / Filter / Sort Bar */}
      <form
        onSubmit={handleSearch}
        className="glass-panel rounded-3xl p-4 md:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
      >
        <input
          type="text"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          placeholder="From (e.g. Dhaka)"
          className="px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
        />
        <input
          type="text"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          placeholder="To (e.g. Cox's Bazar)"
          className="px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
        />

        <div className="relative">
          <SlidersHorizontal className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(1);
            }}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="All">All Transports</option>
            <option value="Bus">Bus</option>
            <option value="Train">Train</option>
            <option value="Launch">Launch</option>
            <option value="Plane">Plane</option>
          </select>
        </div>

        <div className="relative">
          <ArrowUpDown className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">Sort: Latest</option>
            <option value="lowToHigh">Price: Low to High</option>
            <option value="highToLow">Price: High to Low</option>
          </select>
        </div>

        <button
          type="submit"
          className="premium-btn py-2.5 px-5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2"
        >
          <Search className="w-4 h-4" />
          <span>Search</span>
        </button>
      </form>

      {/* Tickets Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 rounded-full border-4 border-teal-600 border-t-transparent animate-spin" />
        </div>
      ) : tickets.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center text-slate-500">
          No approved tickets match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tickets.map((ticket) => (
            <TicketCard key={ticket._id} ticket={ticket} showRoute showDeparture />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 disabled:opacity-40 hover:border-teal-500 transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-semibold">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 disabled:opacity-40 hover:border-teal-500 transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function AllTicketsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 rounded-full border-4 border-teal-600 border-t-transparent animate-spin" />
        </div>
      }
    >
      <AllTicketsContent />
    </Suspense>
  );
}