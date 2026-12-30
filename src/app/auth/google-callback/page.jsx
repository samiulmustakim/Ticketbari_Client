"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function GoogleCallbackPage() {
  const router = useRouter();
  const auth = useAuth();
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function finishGoogleLogin() {
      try {
        const res = await fetch("/api/auth/sync-google", {
          method: "POST",
          credentials: "include",
          cache: "no-store",
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data?.error || "Google login sync failed.");
        }

        const user = data?.user || data;
        const token = data?.token || data?.accessToken || "";

        if (typeof window !== "undefined") {
          if (user) localStorage.setItem("ticketbari_user", JSON.stringify(user));
          if (token) localStorage.setItem("ticketbari_token", token);
        }

        if (typeof auth?.persistAuth === "function") {
          auth.persistAuth(user, token);
        } else if (typeof auth?.setAuthSession === "function") {
          auth.setAuthSession({ user, token });
        }

        const nextPath =
          typeof auth?.getDashboardPath === "function"
            ? auth.getDashboardPath(user?.role)
            : "/";

        if (active) {
          router.replace(nextPath || "/");
          router.refresh();
        }
      } catch (err) {
        if (active) {
          setError(err?.message || "Could not complete Google Sign-In.");
        }
      }
    }

    finishGoogleLogin();
    return () => {
      active = false;
    };
  }, [router, auth]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 px-4 text-center">
      {error ? (
        <div className="max-w-md space-y-3 rounded-3xl border border-rose-500/30 bg-rose-500/10 p-6">
          <p className="text-sm font-bold text-rose-600 dark:text-rose-300">
            {error}
          </p>
          <button
            type="button"
            onClick={() => router.replace("/login")}
            className="rounded-full bg-slate-900 px-5 py-2 text-xs font-extrabold text-white dark:bg-white dark:text-slate-900"
          >
            Back to Login
          </button>
        </div>
      ) : (
        <>
          <Loader2 className="h-7 w-7 animate-spin text-fuchsia-500" />
          <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
            Completing Google Sign-In...
          </p>
        </>
      )}
    </div>
  );
}