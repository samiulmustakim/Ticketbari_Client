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
  ArrowUpRight,
} from "lucide-react";
import TicketBariLogo from "@/components/TicketBariLogo";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/tickets", label: "All Tickets" },
  { href: "/dashboard", label: "Dashboard" },
];

const LETTER_PALETTE = [
  "#d946ef",
  "#7c3aed",
  "#06b6d4",
  "#14b8a6",
  "#f59e0b",
];

function KineticHoverWord({
  text,
  pulseKey = 0,
  hovered = false,
  isActive = false,
  isBrandAccent = false,
  className = "",
}) {
  const chars = Array.from(text);

  return (
    <span className={cn("inline-flex items-center select-none", className)}>
      {chars.map((ch, i) => {
        const morphColor = isActive
          ? "#ffffff"
          : LETTER_PALETTE[i % LETTER_PALETTE.length];

        const baseColor = isBrandAccent ? "#f43f5e" : "currentColor";

        return (
          <motion.span
            key={`${pulseKey}-${i}`}
            initial={false}
            animate={
              pulseKey > 0
                ? {
                    y: [0, -7, 2, 0],
                    scale: [1, 1.22, 0.96, 1],
                    rotate: [0, i % 2 === 0 ? -6 : 6, 0],
                    color: [morphColor, "#f59e0b", morphColor],
                  }
                : hovered
                ? {
                    y: -3,
                    scale: 1.12,
                    color: morphColor,
                  }
                : {
                    y: 0,
                    scale: 1,
                    rotate: 0,
                    color: baseColor,
                  }
            }
            transition={
              pulseKey > 0
                ? {
                    duration: 0.45,
                    delay: i * 0.025,
                    ease: [0.22, 1, 0.36, 1],
                  }
                : {
                    type: "spring",
                    stiffness: 460,
                    damping: 24,
                    delay: hovered ? i * 0.02 : 0,
                  }
            }
            className="inline-block whitespace-pre will-change-transform"
          >
            {ch}
          </motion.span>
        );
      })}
    </span>
  );
}

function NavPillLink({
  href,
  label,
  active,
  onNavigate,
  variant = "desktop",
}) {
  const [pulseKey, setPulseKey] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [spot, setSpot] = useState({ x: 50, y: 50, show: false });
  const linkRef = useRef(null);

  const onMove = (e) => {
    const el = linkRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
      show: true,
    });
  };

  return (
    <Link
      ref={linkRef}
      href={href}
      onPointerEnter={() => setHovered(true)}
      onPointerMove={onMove}
      onPointerLeave={() => {
        setHovered(false);
        setSpot((s) => ({ ...s, show: false }));
      }}
      onClick={() => {
        setPulseKey((k) => k + 1);
        onNavigate?.();
      }}
      className={cn(
        "group relative shrink-0 whitespace-nowrap font-extrabold transition-colors",
        variant === "desktop"
          ? "rounded-full px-4 py-1.5 text-xs"
          : "rounded-xl py-2.5 text-center text-xs",
        active ? "text-white" : "text-slate-700 dark:text-slate-200"
      )}
    >
      {active && (
        <motion.span
          layoutId={
            variant === "desktop" ? "tb-desktop-pill" : "tb-mobile-pill"
          }
          transition={{ type: "spring", stiffness: 440, damping: 30 }}
          className={cn(
            "pointer-events-none absolute inset-0 bg-gradient-to-r from-fuchsia-600 via-violet-600 to-teal-500 shadow-[0_8px_24px_-6px_rgba(124,58,237,0.75)]",
            variant === "desktop" ? "rounded-full" : "rounded-xl"
          )}
        />
      )}

      {!active && (
        <span
          aria-hidden="true"
          style={{
            opacity: spot.show ? 1 : 0,
            background: `radial-gradient(64px circle at ${spot.x}% ${spot.y}%, rgba(217,70,239,0.22), rgba(20,184,166,0.14) 65%, transparent 100%)`,
          }}
          className={cn(
            "pointer-events-none absolute inset-0 transition-opacity duration-200",
            variant === "desktop" ? "rounded-full" : "rounded-xl"
          )}
        />
      )}

      {!active && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 bottom-0.5 left-3 h-[2px] origin-center scale-x-0 rounded-full bg-gradient-to-r from-fuchsia-500 via-violet-500 to-teal-400 transition-transform duration-300 group-hover:scale-x-100"
        />
      )}

      <span className="relative z-10 inline-flex items-center justify-center gap-1">
        <KineticHoverWord
          text={label}
          pulseKey={pulseKey}
          hovered={hovered}
          isActive={active}
        />
      </span>
    </Link>
  );
}

function OrbitingGradientRim({
  children,
  className = "",
  roundedClass = "rounded-full",
}) {
  const wrapRef = useRef(null);
  const [mouseGlow, setMouseGlow] = useState({ x: 50, y: 50, active: false });

  const handleMove = (e) => {
    const el = wrapRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setMouseGlow({
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
      active: true,
    });
  };

  return (
    <div
      ref={wrapRef}
      onPointerMove={handleMove}
      onPointerLeave={() => setMouseGlow((m) => ({ ...m, active: false }))}
      className={cn(
        "relative p-[2px] shadow-[0_18px_46px_-14px_rgba(109,40,217,0.32)] dark:shadow-[0_20px_54px_-14px_rgba(168,85,247,0.62)]",
        roundedClass,
        className
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-0 overflow-hidden",
          roundedClass
        )}
      >
        <motion.div
          aria-hidden="true"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 9, ease: "linear" }}
          style={{
            background:
              "conic-gradient(from 0deg, #ec4899, #8b5cf6, #06b6d4, #10b981, #f59e0b, #ec4899)",
          }}
          className="absolute -inset-[140%] opacity-80 dark:opacity-95"
        />

        <div
          aria-hidden="true"
          style={{
            opacity: mouseGlow.active ? 1 : 0,
            background: `radial-gradient(260px circle at ${mouseGlow.x}% ${mouseGlow.y}%, rgba(255,255,255,0.95), rgba(236,72,153,0.75) 35%, transparent 72%)`,
          }}
          className="absolute inset-0 mix-blend-overlay transition-opacity duration-200"
        />
      </div>

      <div className={cn("relative z-10 h-full w-full", roundedClass)}>
        {children}
      </div>
    </div>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const dropdownRef = useRef(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [brandBurst, setBrandBurst] = useState(0);
  const [ticketHovered, setTicketHovered] = useState(false);
  const [bariHovered, setBariHovered] = useState(false);
  const [signInHovered, setSignInHovered] = useState(false);
  const [themeSpin, setThemeSpin] = useState(0);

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
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, []);

  const toggleTheme = useCallback(() => {
    if (typeof document === "undefined") return;
    const next = !dark;
    setDark(next);
    setThemeSpin((s) => s + 360);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  }, [dark]);

  const handleLogout = async () => {
    setMobileOpen(false);
    setProfileOpen(false);
    await logout?.();
    router.push("/login");
    router.refresh();
  };

  const rawRole = String(user?.role || "user").toLowerCase();
  const roleLabel = ["admin", "vendor", "user"].includes(rawRole)
    ? rawRole
    : "user";
  const displayName = user?.name || user?.email?.split("@")[0] || "Account";

  return (
    <MotionConfig reducedMotion="user">
      <header className="sticky top-0 z-[100] mx-auto max-w-7xl px-3 pt-3 sm:px-6">
        <OrbitingGradientRim roundedClass="rounded-full">
          <nav className="relative flex h-14 items-center justify-between gap-3 rounded-full bg-white/95 px-3.5 text-slate-900 backdrop-blur-2xl dark:bg-[#080417]/95 dark:text-white">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(ellipse_at_top_left,rgba(217,70,239,0.09),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(20,184,166,0.10),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top_left,rgba(217,70,239,0.18),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(20,184,166,0.16),transparent_55%)]"
            />

            {/* Brand */}
            <Link
              href="/"
              onClick={() => setBrandBurst((b) => b + 1)}
              aria-label="TicketBari Home"
              className="group relative z-10 flex shrink-0 items-center gap-2 rounded-full pr-2"
            >
              <TicketBariLogo size={36} pulseKey={brandBurst} />
              <span className="inline-flex items-center text-base font-black tracking-tight text-slate-900 dark:text-white">
                <span
                  onPointerEnter={() => setTicketHovered(true)}
                  onPointerLeave={() => setTicketHovered(false)}
                >
                  <KineticHoverWord
                    text="Ticket"
                    pulseKey={brandBurst}
                    hovered={ticketHovered}
                  />
                </span>
                <span
                  onPointerEnter={() => setBariHovered(true)}
                  onPointerLeave={() => setBariHovered(false)}
                >
                  <KineticHoverWord
                    text="Bari"
                    pulseKey={brandBurst}
                    hovered={bariHovered}
                    isBrandAccent
                  />
                </span>
              </span>
            </Link>

            {/* Center Capsule Links */}
            <div className="relative z-10 hidden items-center gap-1 rounded-full border border-slate-200/90 bg-slate-100/85 p-1 md:flex dark:border-white/10 dark:bg-white/[0.05]">
              {NAV_LINKS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname?.startsWith(item.href);
                return (
                  <NavPillLink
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
            <div className="relative z-20 flex shrink-0 items-center gap-2">
              <motion.button
                type="button"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.9 }}
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-violet-700 shadow-xs transition hover:border-fuchsia-400 dark:border-white/15 dark:bg-white/[0.06] dark:text-amber-300 dark:hover:border-fuchsia-400/60"
              >
                <motion.span
                  animate={{ rotate: themeSpin }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-flex"
                >
                  {dark ? (
                    <Sun className="h-4 w-4" />
                  ) : (
                    <Moon className="h-4 w-4" />
                  )}
                </motion.span>
              </motion.button>

              {/* Desktop Auth */}
              <div className="relative hidden shrink-0 md:block" ref={dropdownRef}>
                {user ? (
                  <>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      aria-expanded={profileOpen}
                      aria-haspopup="menu"
                      onClick={() => setProfileOpen((o) => !o)}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white/95 py-1 pr-3 pl-1.5 text-xs font-bold text-slate-900 shadow-xs transition hover:border-fuchsia-400/70 dark:border-white/15 dark:bg-white/[0.07] dark:text-white dark:hover:border-fuchsia-400/70"
                    >
                      <img
                        src={
                          user?.photoURL ||
                          "https://i.ibb.co/4pDNDk1/avatar.png"
                        }
                        alt={displayName}
                        className="h-7 w-7 rounded-full border border-fuchsia-500/50 object-cover"
                      />
                      <span className="capitalize">{roleLabel}</span>
                      <ChevronDown
                        className={cn(
                          "h-3.5 w-3.5 text-slate-500 transition-transform duration-200 dark:text-slate-300",
                          profileOpen && "rotate-180"
                        )}
                      />
                    </motion.button>

                    <AnimatePresence>
                      {profileOpen && (
                        <motion.div
                          key="tb-desktop-profile-menu"
                          role="menu"
                          initial={{ opacity: 0, y: 10, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.96 }}
                          transition={{ duration: 0.18 }}
                          className="pointer-events-auto absolute top-full right-0 z-[999] mt-2.5 w-64 overflow-hidden rounded-3xl border border-slate-200 bg-white p-2 text-slate-900 shadow-[0_28px_70px_-14px_rgba(15,23,42,0.3)] dark:border-white/15 dark:bg-[#0c0720] dark:text-white dark:shadow-[0_28px_70px_-14px_rgba(0,0,0,0.95)]"
                        >
                          <div className="mb-1 rounded-2xl bg-gradient-to-r from-fuchsia-500/10 via-violet-500/10 to-teal-500/10 px-3 py-2.5">
                            <p className="truncate text-xs font-extrabold">
                              {displayName}
                            </p>
                            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                              {user?.email}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <Link
                              href="/dashboard"
                              onClick={() => setProfileOpen(false)}
                              className="group flex items-center justify-between rounded-2xl px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-violet-50 dark:text-slate-200 dark:hover:bg-white/10"
                            >
                              <span className="flex items-center gap-2.5">
                                <LayoutDashboard className="h-4 w-4 text-violet-600 dark:text-fuchsia-400" />
                                Dashboard
                              </span>
                              <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
                            </Link>
                            <Link
                              href={`/dashboard/${roleLabel}/profile`}
                              onClick={() => setProfileOpen(false)}
                              className="group flex items-center justify-between rounded-2xl px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-violet-50 dark:text-slate-200 dark:hover:bg-white/10"
                            >
                              <span className="flex items-center gap-2.5">
                                <User className="h-4 w-4 text-teal-600 dark:text-teal-300" />
                                My Profile
                              </span>
                              <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
                            </Link>
                            <button
                              type="button"
                              onClick={handleLogout}
                              className="flex w-full cursor-pointer items-center gap-2.5 rounded-2xl px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-500/15"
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
                  <OrbitingGradientRim roundedClass="rounded-full">
                    <Link
                      href="/login"
                      onPointerEnter={() => setSignInHovered(true)}
                      onPointerLeave={() => setSignInHovered(false)}
                      className="group relative inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-fuchsia-600 via-violet-600 to-indigo-600 px-4.5 py-2 text-xs font-extrabold text-white transition hover:brightness-110"
                    >
                      <Sparkles className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-45" />
                      <KineticHoverWord
                        text="Sign In"
                        hovered={signInHovered}
                        isActive
                      />
                    </Link>
                  </OrbitingGradientRim>
                )}
              </div>

              {/* Mobile Toggle */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => setMobileOpen((o) => !o)}
                aria-label="Toggle menu"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-900 transition hover:border-fuchsia-400 md:hidden dark:border-white/15 dark:bg-white/[0.06] dark:text-white"
              >
                {mobileOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </motion.button>
            </div>
          </nav>
        </OrbitingGradientRim>

        {/* Mobile Command Sheet */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="mt-2.5"
            >
              <OrbitingGradientRim roundedClass="rounded-[1.75rem]">
                <div className="rounded-[1.75rem] bg-white/98 p-3 text-slate-900 backdrop-blur-2xl dark:bg-[#09051a]/98 dark:text-white">
                  <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-slate-200/80 bg-slate-100/85 p-1 dark:border-white/10 dark:bg-white/[0.05]">
                    {NAV_LINKS.map((item) => {
                      const active =
                        item.href === "/"
                          ? pathname === "/"
                          : pathname?.startsWith(item.href);
                      return (
                        <NavPillLink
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
                            src={
                              user?.photoURL ||
                              "https://i.ibb.co/4pDNDk1/avatar.png"
                            }
                            alt={displayName}
                            className="h-9 w-9 shrink-0 rounded-full border border-fuchsia-500/50 object-cover"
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
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-emerald-700 dark:text-emerald-300">
                          <ShieldCheck className="h-3 w-3" />
                          {roleLabel}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          href={`/dashboard/${roleLabel}/profile`}
                          className="flex items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-100 dark:hover:bg-white/10"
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
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-fuchsia-600 via-violet-600 to-indigo-600 py-2.5 text-xs font-extrabold text-white shadow-[0_12px_28px_-8px_rgba(124,58,237,0.7)]"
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
                </div>
              </OrbitingGradientRim>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </MotionConfig>
  );
}