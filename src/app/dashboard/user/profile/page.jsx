"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Mail, Shield, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");
const DEFAULT_AVATAR = "https://i.ibb.co/4pDNDk1/avatar.png";

export default function UserProfilePage() {
  const router = useRouter();
  const { user, token, loading: authLoading } = useAuth();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const safetyTimer = setTimeout(() => {
      setLoading(false);
    }, 3500);

    if (authLoading) {
      return () => clearTimeout(safetyTimer);
    }

    if (!user) {
      clearTimeout(safetyTimer);
      setLoading(false);
      router.replace("/login");
      return;
    }

    setProfile(user);

    let active = true;
    const controller = new AbortController();

    async function loadProfile() {
      try {
        const activeToken =
          token ||
          (typeof window !== "undefined"
            ? localStorage.getItem("ticketbari_token") || localStorage.getItem("token")
            : null);

        const res = await fetch(`${API_BASE}/api/auth/me`, {
          credentials: "include",
          signal: controller.signal,
          headers: activeToken ? { Authorization: `Bearer ${activeToken}` } : {},
          cache: "no-store",
        });

        if (res.ok) {
          const data = await res.json().catch(() => ({}));
          const serverUser = data?.user || data?.data || data;
          if (active && serverUser && typeof serverUser === "object") {
            setProfile((prev) => ({ ...prev, ...serverUser }));
          }
        }
      } catch {
        // Keep AuthContext user fallback
      } finally {
        clearTimeout(safetyTimer);
        if (active) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      active = false;
      controller.abort();
      clearTimeout(safetyTimer);
    };
  }, [authLoading, user, token, router]);

  if (loading && !user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center gap-2 text-slate-500">
        <Loader2 className="w-6 h-6 animate-spin text-teal-600" />
        <span className="text-sm font-medium">Loading profile...</span>
      </div>
    );
  }

  const current = profile || user;

  if (!current) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-slate-500">
        Redirecting to login...
      </div>
    );
  }

  return (
    <section className="max-w-3xl mx-auto px-4 py-10">
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/10 space-y-6">
        <div className="flex items-center gap-4">
          <img
            src={current?.photoURL || current?.avatar || DEFAULT_AVATAR}
            alt={current?.name || "Samiul"}
            referrerPolicy="no-referrer"
            className="w-20 h-20 rounded-2xl object-cover border border-teal-500/30"
          />
          <div>
            <h1 className="text-2xl font-extrabold">{current?.name || "Samiul"}</h1>
            <p className="text-xs font-bold uppercase text-teal-600 mt-1">
              {current?.role || "user"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="p-4 rounded-2xl bg-slate-100/80 dark:bg-slate-900/80 flex items-center gap-3">
            <User className="w-4 h-4 text-teal-600" />
            <div>
              <p className="text-xs text-slate-500">Full Name</p>
              <p className="font-semibold">{current?.name || "Samiul"}</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-100/80 dark:bg-slate-900/80 flex items-center gap-3">
            <Mail className="w-4 h-4 text-teal-600" />
            <div>
              <p className="text-xs text-slate-500">Email</p>
              <p className="font-semibold">{current?.email || "—"}</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-100/80 dark:bg-slate-900/80 flex items-center gap-3">
            <Shield className="w-4 h-4 text-teal-600" />
            <div>
              <p className="text-xs text-slate-500">Account Role</p>
              <p className="font-semibold capitalize">{current?.role || "user"}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}