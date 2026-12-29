"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { Upload, Sparkles, ArrowRight } from "lucide-react";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import DashboardShell from "@/components/DashboardShell";
import { cn } from "@/lib/utils";

const PERK_OPTIONS = ["AC", "WiFi", "Snacks", "Charging Port", "Blanket"];

export default function AddTicketPage() {
  const router = useRouter();
  const { user } = useAuth();
  const cardRef = useRef(null);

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

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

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

  const inputClass =
    "w-full rounded-2xl border border-slate-900/15 bg-white/85 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/25 dark:border-white/15 dark:bg-slate-950/75 dark:text-white dark:focus:border-fuchsia-400";

  return (
    <DashboardShell requiredRole="vendor">
      <MotionConfig reducedMotion="user">
        <motion.div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          initial={{ opacity: 0, y: 26, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="aurora-card space-y-6 p-6 md:p-8"
        >
          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/25 bg-violet-500/10 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:border-fuchsia-400/30 dark:bg-fuchsia-500/10 dark:text-fuchsia-300">
              <Sparkles className="h-3 w-3 text-amber-500 dark:text-amber-300" />
              Vendor Listing
            </span>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900 dark:text-white md:text-3xl">
              Add <span className="text-gradient-aurora">Ticket</span>
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              New tickets start as pending until Admin approves them.
            </p>
          </div>

          {user?.isFraud && (
            <div className="relative z-10 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 text-sm font-semibold text-rose-600 dark:text-rose-300">
              Your vendor account is marked as fraud. You cannot add new tickets.
            </div>
          )}

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="relative z-10 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-sm font-semibold text-rose-600 dark:text-rose-300"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="relative z-10 space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Ticket Title (e.g. Green Line AC Business)"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={inputClass}
              />
              <select
                value={form.transportType}
                onChange={(e) =>
                  setForm({ ...form, transportType: e.target.value })
                }
                className={inputClass}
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
                onChange={(e) =>
                  setForm({ ...form, fromLocation: e.target.value })
                }
                className={inputClass}
              />
              <input
                type="text"
                required
                placeholder="To Location (e.g. Cox's Bazar)"
                value={form.toLocation}
                onChange={(e) =>
                  setForm({ ...form, toLocation: e.target.value })
                }
                className={inputClass}
              />
              <input
                type="number"
                required
                min={1}
                placeholder="Price per unit ($)"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className={inputClass}
              />
              <input
                type="number"
                required
                min={1}
                placeholder="Ticket Quantity"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                className={inputClass}
              />
              <input
                type="datetime-local"
                required
                value={form.departureDateTime}
                onChange={(e) =>
                  setForm({ ...form, departureDateTime: e.target.value })
                }
                className={inputClass}
              />
              <div className="space-y-1.5">
                <label className="flex cursor-pointer items-center gap-2 rounded-2xl border border-dashed border-violet-500/40 bg-white/70 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:border-fuchsia-500 dark:border-fuchsia-400/40 dark:bg-slate-950/60 dark:text-slate-200">
                  <Upload className="h-4 w-4 text-violet-600 dark:text-fuchsia-300" />
                  <span>{form.image ? "Change Ticket Image" : "Upload Ticket Image"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
                {uploading && (
                  <p className="text-xs font-semibold text-violet-600 dark:text-fuchsia-300">
                    Uploading to ImgBB...
                  </p>
                )}
                {form.image && (
                  <p className="truncate text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    Uploaded: {form.image}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Perks
              </p>
              <div className="flex flex-wrap gap-2">
                {PERK_OPTIONS.map((perk) => {
                  const active = perks.includes(perk);
                  return (
                    <motion.button
                      key={perk}
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => togglePerk(perk)}
                      className={cn(
                        "rounded-full border px-4 py-1.5 text-xs font-bold transition",
                        active
                          ? "border-transparent bg-gradient-to-r from-fuchsia-600 via-violet-600 to-indigo-600 text-white shadow-[0_8px_20px_-8px_rgba(168,85,247,0.8)]"
                          : "border-slate-900/15 bg-white/75 text-slate-700 hover:border-violet-500/50 dark:border-white/15 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:border-fuchsia-400/60"
                      )}
                    >
                      {perk}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 pt-2 md:grid-cols-2">
              <input
                type="text"
                readOnly
                value={user?.name || ""}
                className="rounded-2xl border border-slate-900/10 bg-slate-100/80 px-4 py-2.5 text-sm text-slate-500 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-400"
              />
              <input
                type="email"
                readOnly
                value={user?.email || ""}
                className="rounded-2xl border border-slate-900/10 bg-slate-100/80 px-4 py-2.5 text-sm text-slate-500 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-400"
              />
            </div>

            <motion.button
              type="submit"
              whileTap={{ scale: 0.98 }}
              disabled={submitting || uploading || user?.isFraud}
              className="premium-btn inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 text-sm font-bold disabled:opacity-50"
            >
              <span>{submitting ? "Adding Ticket..." : "Add Ticket"}</span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </form>
        </motion.div>
      </MotionConfig>
    </DashboardShell>
  );
}