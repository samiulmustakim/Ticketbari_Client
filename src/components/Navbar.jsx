"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  Menu,
  X,
  Sun,
  Moon,
  LayoutDashboard,
  User,
  LogOut,
  ChevronDown,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import TicketBariLogo from "@/components/TicketBariLogo";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/tickets", label: "All Tickets" },
  { href: "/dashboard", label: "Dashboard" },
];

function KineticText({ text, pulseKey, className = "" }) {
  const letters = Array.from(text);

  return (
    <span className={cn("inline-flex items-center", className)}>
      {letters.map((char, idx) => (
        <motion.span
          key={`${pulseKey}-${idx}`}
          initial={
            pulseKey > 0 ? { y: 0, scale: 1, color: "currentColor" } : false
          }
          animate={
            pulseKey > 0
              ? {
                  y: [0, -5, 2, 0],
                  scale: [1, 1.18, 0.96, 1],
                  textShadow: [
                    "0 0 0px rgba(217,70,239,0)",
                    "0 0 14px rgba(217,70,239,0.9)",
                    "0 0 8px rgba(45,212,191,0.65)",
                    "0 0 0px rgba(217,70,239,0)",
                  ],
                }
              : { y: 0, scale: 1 }
          }
          transition={{
            duration: 0.42,
            delay: idx * 0.025,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block whitespace-pre"
        >
          {char}
        </motion.span>
      ))}
    </span>
  );
}

function KineticNavItem({
  href,
  label,
  active,
  onNavigate,
  variant = "desktop",
}) {
  const [ripples, setRipples] = useState([]);
  const [burstCount, setBurstCount] = useState(0);

  const triggerKinetic = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX ? e.clientX - rect.left : rect.width / 2;
    const y = e.clientY ? e.clientY - rect.top : rect.height / 2;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    setRipples((prev) => [...prev.slice(-3), { id, x, y }]);
    setBurstCount((c) => c + 1);
    onNavigate?.();
  };

  return (
    <Link
      href={href}
      onClick={triggerKinetic}
      className={cn(
        "group relative overflow-hidden font-extrabold transition-colors",
        variant === "desktop"
          ? "rounded-full px-4 py-1.5 text-xs"
          : "rounded-xl py-2 text-center text-xs",
        active
          ? "text-white"
          : "text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
      )}
    >
      {active && (
        <motion.span
          layoutId={
            variant === "desktop" ? "desktop-nav-pill" : "mobile-nav-pill"
          }
          transition={{ type: "spring", stiffness: 460, damping: 32 }}
          className={cn(
            "absolute inset-0 bg-gradient-to-r from-fuchsia-600 via-violet-600 to-teal-500 shadow-[0_0_20px_rgba(168,85,247,0.65)]",
            variant === "desktop" ? "rounded-full" : "rounded-xl"
          )}
        />
      )}

      {ripples.map((r) => (
        <span
          key={r.id}
          onAnimationEnd={() =>
            setRipples((prev) => prev.filter((item) => item.id !== r.id))
          }
          style={{ left: r.x, top: r.y, width: 28, height: 28 }}
          className="nav-ripple-wave"
        />
      ))}

      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

      <span className="relative z-10 inline-flex items-center justify-center gap-1">
        <KineticText text={label} pulseKey={burstCount} />
      </span>
    </Link>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const navRef = useRef(null);
  const dropdownRef = useRef(null);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [dark, setDark] = useState(true);
  const [brandBurst, setBrandBurst] = useState(0);
  const [glint, setGlint] = useState({ x: 50, y: 50, active: false });

  useEffect(() => {
    if (typeof document === "undefined") return;
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handlePointerMove = useCallback((e) => {
    const el = navRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setGlint({ x, y, active: true });
  }, []);

  const toggleTheme = () => {
    if (typeof document === "undefined") return;
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  };

  const handleLogout = async () => {
    setMobileOpen(false);
    setProfileOpen(false);
    await logout?.();
    router.push("/login");
  };

  const roleLabel = String(user?.role || "user").toLowerCase();
  const displayName = user?.name || user?.email?.split("@")[0] || "Account";

  return (
    <MotionConfig reducedMotion="user">
      <header className="sticky top-0 z-50 mx-auto max-w-7xl px-3 pt-3 sm:px-6">
        <nav
          ref={navRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setGlint((g) => ({ ...g, active: false }))}
          className="aurora-nav-shell relative flex h-14 items-center justify-between gap-3 rounded-full border border-slate-900/10 bg-white/90 px-3.5 text-slate-900 shadow-[0_14px_38px_-14px_rgba(124,58,237,0.28)] backdrop-blur-2xl dark:border-white/15 dark:bg-[#09051a]/92 dark:text-white dark:shadow-[0_14px_38px_-14px_rgba(124,58,237,0.5)]"
        >
          {/* Pointer-reactive glint inside pill */}
          <div
            aria-hidden="true"
            style={{
              opacity: glint.active ? 1 : 0,
              background: `radial-gradient(200px circle at ${glint.x}% ${glint.y}%, rgba(217,70,239,0.2), rgba(45,212,191,0.1) 45%, transparent 75%)`,
            }}
            className="pointer-events-none absolute inset-0 rounded-full transition-opacity duration-300"
          />

          {/* Brand */}
          <Link
            href="/"
            onClick={() => setBrandBurst((b) => b + 1)}
            aria-label="TicketBari Home"
            className="group relative z-10 flex shrink-0 items-center gap-2 rounded-full pr-2"
          >
            <TicketBariLogo size={36} pulseKey={brandBurst} />
            <span className="text-base font-black tracking-tight text-slate-900 dark:text-white">
              <span>
                <KineticText text="Ticket" pulseKey={brandBurst} />
              </span>
              <span className="text-rose-500 dark:text-rose-400">
                <KineticText text="Bari" pulseKey={brandBurst} />
              </span>
            </span>
          </Link>

          {/* Desktop Links */}
          <div className="relative z-10 hidden items-center gap-1 rounded-full border border-slate-900/10 bg-slate-900/[0.04] p-1 md:flex dark:border-white/10 dark:bg-white/[0.04]">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(item.href);
              return (
                <KineticNavItem
                  key={item.href}
                  href={item.href}
                  label={item.label}
                  active={active}
                  variant="desktop"
                />
              );
            })}
          </div>

          {/* Right Controls */}
          <div className="relative z-10 flex items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.88, rotate: 20 }}
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-900/10 bg-slate-900/[0.04] text-amber-500 transition hover:border-violet-500/40 hover:bg-slate-900/[0.08] dark:border-white/15 dark:bg-white/[0.05] dark:text-amber-300 dark:hover:border-fuchsia-400/50 dark:hover:bg-white/10"
            >
              {dark ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4 text-violet-700" />
              )}
            </motion.button>

            {/* Desktop Auth */}
            <div className="relative hidden md:block" ref={dropdownRef}>
              {user ? (
                <>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setProfileOpen((o) => !o)}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-900/10 bg-slate-900/[0.05] py-1 pr-3 pl-1.5 text-xs font-bold text-slate-900 transition hover:border-violet-500/50 dark:border-white/15 dark:bg-white/[0.06] dark:text-white dark:hover:border-fuchsia-400/60"
                  >
                    <img
                      src={user?.photoURL || "https://i.ibb.co/4pDNDk1/avatar.png"}
                      alt={displayName}
                      className="h-7 w-7 rounded-full border border-violet-500/40 object-cover dark:border-fuchsia-400/50"
                    />
                    <span className="capitalize">{roleLabel}</span>
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 text-slate-500 transition-transform dark:text-slate-300",
                        profileOpen && "rotate-180"
                      )}
                    />
                  </motion.button>

                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.96 }}
                        transition={{ duration: 0.16 }}
                        className="absolute right-0 mt-2.5 w-60 rounded-3xl border border-slate-200 bg-white/98 p-2 text-slate-900 shadow-[0_24px_60px_-12px_rgba(15,23,42,0.28)] backdrop-blur-2xl dark:border-white/15 dark:bg-[#0c0720]/98 dark:text-white dark:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.9)]"
                      >
                        <div className="border-b border-slate-200/80 px-3 py-2.5 dark:border-white/10">
                          <p className="truncate text-xs font-extrabold">
                            {displayName}
                          </p>
                          <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                            {user?.email}
                          </p>
                        </div>
                        <div className="space-y-1 pt-1.5">
                          <Link
                            href="/dashboard"
                            className="flex items-center gap-2.5 rounded-2xl px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
                          >
                            <LayoutDashboard className="h-4 w-4 text-violet-600 dark:text-fuchsia-400" />
                            Dashboard
                          </Link>
                          <Link
                            href={`/dashboard/${roleLabel}/profile`}
                            className="flex items-center gap-2.5 rounded-2xl px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
                          >
                            <User className="h-4 w-4 text-teal-600 dark:text-teal-300" />
                            My Profile
                          </Link>
                          <button
                            type="button"
                            onClick={handleLogout}
                            className="flex w-full items-center gap-2.5 rounded-2xl px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/15"
                          >
                            <LogOut className="h-4 w-4" />
                            Logout
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                <Link
                  href="/login"
                  className="premium-btn rounded-full px-4 py-2 text-xs font-extrabold"
                >
                  Sign In
                </Link>
              )}
            </div>

            {/* Mobile Toggle */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle menu"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-900/10 bg-slate-900/[0.05] text-slate-900 transition hover:border-violet-500/50 md:hidden dark:border-white/15 dark:bg-white/[0.06] dark:text-white dark:hover:border-fuchsia-400/60"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </motion.button>
          </div>
        </nav>

        {/* Mobile Command Sheet */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="mt-2.5 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white/98 p-3 text-slate-900 shadow-[0_24px_70px_-15px_rgba(15,23,42,0.25)] backdrop-blur-2xl md:hidden dark:border-white/15 dark:bg-[#0b061d]/98 dark:text-white dark:shadow-[0_24px_70px_-15px_rgba(0,0,0,0.9)]"
            >
              <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-slate-200/80 bg-slate-100/80 p-1 dark:border-white/10 dark:bg-white/[0.04]">
                {NAV_LINKS.map((item) => {
                  const active =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname?.startsWith(item.href);
                  return (
                    <KineticNavItem
                      key={item.href}
                      href={item.href}
                      label={item.label}
                      active={active}
                      variant="mobile"
                      onNavigate={() =>
                        setTimeout(() => setMobileOpen(false), 180)
                      }
                    />
                  );
                })}
              </div>

              {user ? (
                <div className="mt-2.5 space-y-2">
                  <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-gradient-to-r from-fuchsia-500/10 via-violet-500/10 to-teal-500/10 px-3 py-2.5 dark:border-white/10">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <img
                        src={user?.photoURL || "https://i.ibb.co/4pDNDk1/avatar.png"}
                        alt={displayName}
                        className="h-9 w-9 shrink-0 rounded-full border border-violet-500/40 object-cover dark:border-fuchsia-400/50"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-extrabold">
                          {displayName}
                        </p>
                        <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                          {user?.email || "Authenticated"}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700 uppercase dark:text-emerald-300">
                      <ShieldCheck className="h-3 w-3" />
                      {roleLabel}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href={`/dashboard/${roleLabel}/profile`}
                      className="flex items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-100 dark:hover:bg-white/10"
                    >
                      <User className="h-3.5 w-3.5 text-teal-600 dark:text-teal-300" />
                      My Profile
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex items-center justify-center gap-1.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-300"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Logout
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-2.5 flex items-center gap-2">
                  <Link
                    href="/login"
                    className="premium-btn flex flex-1 items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-extrabold"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Sign In to Book
                  </Link>
                  <Link
                    href="/register"
                    className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 dark:border-white/15 dark:bg-white/[0.06] dark:text-white"
                  >
                    Register
                  </Link>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </MotionConfig>
  );
}