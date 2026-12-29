"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

const DEFAULT_AVATAR = "https://i.ibb.co/4pDNDk1/avatar.png";

export default function AdminProfilePage() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="py-16 text-center text-slate-400">Loading profile...</div>;
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 rounded-3xl glass-panel text-center space-y-4">
        <p className="text-sm text-slate-500">You are not signed in yet.</p>
        <Link href="/login" className="inline-block premium-btn px-5 py-2.5 rounded-xl text-sm font-semibold">
          Go to Login
        </Link>
      </div>
    );
  }

  const avatarSrc = user.photoURL || user.avatar || user.image || DEFAULT_AVATAR;

  return (
    <section className="max-w-xl mx-auto my-8 p-8 rounded-3xl glass-panel space-y-6">
      <div className="flex items-center gap-5">
        <img
          src={avatarSrc}
          alt={user.name || "Admin"}
          referrerPolicy="no-referrer"
          onError={(e) => {
            e.currentTarget.src = DEFAULT_AVATAR;
          }}
          className="w-24 h-24 rounded-full object-cover border-2 border-emerald-500 shadow-lg"
        />
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">{user.name}</h1>
          <p className="text-sm text-slate-500">{user.email}</p>
          <span className="inline-block text-xs font-semibold uppercase px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
            Role: {user.role || "admin"}
          </span>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-3">
        <Link href="/dashboard/admin/manage-tickets" className="premium-btn px-4 py-2.5 rounded-xl text-sm font-semibold">
          Manage Tickets
        </Link>
        <Link
          href="/dashboard/admin/manage-users"
          className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold hover:border-teal-500 transition"
        >
          Manage Users
        </Link>
      </div>
    </section>
  );
}