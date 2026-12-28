"use client";

import DashboardShell from "@/components/DashboardShell";
import { useAuth } from "@/context/AuthContext";

export default function AdminProfilePage() {
  const { user } = useAuth();

  return (
    <DashboardShell requiredRole="admin">
      <div className="glass-panel rounded-3xl p-8 flex flex-col sm:flex-row items-center gap-6">
        <img
          src={user?.photoURL || "https://i.ibb.co/4pDNDk1/avatar.png"}
          alt={user?.name}
          className="w-24 h-24 rounded-full object-cover border-4 border-teal-500/30"
        />
        <div className="space-y-1.5 text-center sm:text-left">
          <span className="inline-block px-3 py-0.5 rounded-full text-xs font-bold uppercase bg-teal-600/15 text-teal-700 dark:text-teal-300">
            {user?.role}
          </span>
          <h1 className="text-2xl font-extrabold">{user?.name}</h1>
          <p className="text-sm text-slate-500">{user?.email}</p>
        </div>
      </div>
    </DashboardShell>
  );
}