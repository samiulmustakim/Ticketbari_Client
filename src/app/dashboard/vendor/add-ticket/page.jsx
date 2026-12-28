"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import DashboardShell from "@/components/DashboardShell";

const PERK_OPTIONS = ["AC", "WiFi", "Snacks", "Charging Port", "Blanket"];

export default function AddTicketPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [form, setForm] = useState({
    title: "",
    fromLocation: "",
    toLocation: "",
    transportType: "Bus",
    price: "",
    quantity: "",
    departureDateTime: "",
    image: "",
  });
  const [perks, setPerks] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      setError("ImgBB API key is missing in .env.local");
      return;
    }

    setUploading(true);
    setError("");
    try {
      const body = new FormData();
      body.append("image", file);
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
        method: "POST",
        body,
      });
      const data = await res.json();
      if (!data.success) throw new Error("ImgBB upload failed");
      setForm((prev) => ({ ...prev, image: data.data.display_url }));
    } catch {
      setError("Image upload failed. Try another image.");
    } finally {
      setUploading(false);
    }
  };

  const togglePerk = (perk) => {
    setPerks((prev) =>
      prev.includes(perk) ? prev.filter((p) => p !== perk) : [...prev, perk]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.image) {
      setError("Please upload a ticket image first.");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/api/tickets", {
        ...form,
        price: Number(form.price),
        quantity: Number(form.quantity),
        perks,
      });
      router.push("/dashboard/vendor/my-tickets");
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to add ticket.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell requiredRole="vendor">
      <div className="glass-panel rounded-3xl p-6 md:p-8 space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold">Add Ticket</h1>
          <p className="text-sm text-slate-500">
            New tickets start as pending until Admin approves them.
          </p>
        </div>

        {user?.isFraud && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 text-sm font-medium">
            Your vendor account is marked as fraud. You cannot add new tickets.
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Ticket Title (e.g. Green Line AC Business)"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-sm"
            />
            <select
              value={form.transportType}
              onChange={(e) => setForm({ ...form, transportType: e.target.value })}
              className="px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-sm"
            >
              <option value="Bus">Bus</option>
              <option value="Train">Train</option>
              <option value="Launch">Launch</option>
              <option value="Plane">Plane</option>
            </select>
            <input
              type="text"
              required
              placeholder="From Location (e.g. Dhaka)"
              value={form.fromLocation}
              onChange={(e) => setForm({ ...form, fromLocation: e.target.value })}
              className="px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-sm"
            />
            <input
              type="text"
              required
              placeholder="To Location (e.g. Cox's Bazar)"
              value={form.toLocation}
              onChange={(e) => setForm({ ...form, toLocation: e.target.value })}
              className="px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-sm"
            />
            <input
              type="number"
              required
              min={1}
              placeholder="Price per unit ($)"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-sm"
            />
            <input
              type="number"
              required
              min={1}
              placeholder="Ticket Quantity"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              className="px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-sm"
            />
            <input
              type="datetime-local"
              required
              value={form.departureDateTime}
              onChange={(e) => setForm({ ...form, departureDateTime: e.target.value })}
              className="px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-sm"
            />
            <div className="space-y-1">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="w-full text-sm file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-teal-600 file:text-white file:font-semibold"
              />
              {uploading && <p className="text-xs text-teal-600">Uploading to ImgBB...</p>}
              {form.image && <p className="text-xs text-emerald-600 truncate">Uploaded: {form.image}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">Perks</p>
            <div className="flex flex-wrap gap-2">
              {PERK_OPTIONS.map((perk) => {
                const active = perks.includes(perk);
                return (
                  <button
                    key={perk}
                    type="button"
                    onClick={() => togglePerk(perk)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                      active
                        ? "bg-teal-600 text-white border-teal-600"
                        : "border-slate-300 dark:border-slate-700"
                    }`}
                  >
                    {perk}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <input
              type="text"
              readOnly
              value={user?.name || ""}
              className="px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/50 text-sm text-slate-500"
            />
            <input
              type="email"
              readOnly
              value={user?.email || ""}
              className="px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/50 text-sm text-slate-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || uploading || user?.isFraud}
            className="premium-btn px-6 py-3 rounded-2xl text-sm font-bold disabled:opacity-50"
          >
            {submitting ? "Adding Ticket..." : "Add Ticket"}
          </button>
        </form>
      </div>
    </DashboardShell>
  );
}