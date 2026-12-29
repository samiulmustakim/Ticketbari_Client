"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  BusFront,
  Mail,
  Phone,
  ShieldCheck,
  CreditCard,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

export default function Footer() {
  const footerRef = useRef(null);

  const handleMouseMove = (e) => {
    const el = footerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--fx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--fy", `${e.clientY - rect.top}px`);
  };

  return (
    <footer
      ref={footerRef}
      onMouseMove={handleMouseMove}
      className="relative mt-28 overflow-hidden border-t border-slate-900/10 bg-white/85 backdrop-blur-2xl dark:border-fuchsia-500/20 dark:bg-[#05030d]/95"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-75"
        style={{
          background:
            "radial-gradient(620px circle at var(--fx, 50%) var(--fy, 0%), rgba(124,58,237,0.10), rgba(236,72,153,0.05) 40%, transparent 72%)",
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-violet-500/50 to-transparent dark:via-fuchsia-400/70" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-16 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="aurora-card mb-14 flex flex-col items-start justify-between gap-6 p-7 sm:flex-row sm:items-center"
        >
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/25 bg-violet-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-violet-700 dark:border-fuchsia-400/30 dark:bg-fuchsia-500/10 dark:text-fuchsia-300">
              <Sparkles className="h-3.5 w-3.5 text-amber-500 dark:text-amber-300" />
              Next-Gen Transit Network
            </div>
            <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Travel Smarter with{" "}
              <span className="text-gradient-aurora">TicketBari</span>
            </h2>
          </div>
          <Link
            href="/tickets"
            className="premium-btn inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm"
          >
            <span>Explore Routes</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500 via-violet-600 to-teal-400 text-white shadow-[0_12px_30px_-8px_rgba(168,85,247,0.75)]">
                <BusFront className="h-5 w-5" />
              </div>
              <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                Ticket<span className="text-gradient-aurora">Bari</span>
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Book bus, train, launch &amp; flight tickets easily with instant
              confirmation and encrypted checkout.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-extrabold uppercase tracking-[0.22em] text-violet-700 dark:text-fuchsia-300">
              Quick Links
            </h3>
            <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
              {[
                { label: "Home", href: "/" },
                { label: "All Tickets", href: "/tickets" },
                { label: "Contact Us", href: "/#contact" },
                { label: "About", href: "/#about" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="group inline-flex items-center gap-1.5 transition-colors hover:text-slate-950 dark:hover:text-white"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-violet-500/0 transition-all duration-200 group-hover:bg-violet-500 dark:group-hover:bg-fuchsia-400" />
                    <span className="transition-transform duration-200 group-hover:translate-x-1">
                      {item.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div id="contact">
            <h3 className="mb-4 text-xs font-extrabold uppercase tracking-[0.22em] text-violet-700 dark:text-fuchsia-300">
              Contact Info
            </h3>
            <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                <span>support@ticketbari.com</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-violet-600 dark:text-fuchsia-400" />
                <span>+880 1700-000000</span>
              </li>
              <li className="flex items-center gap-3 pt-1.5">
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl border border-slate-900/10 bg-slate-900/[0.03] px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:border-violet-500/40 hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-fuchsia-400/50 dark:hover:text-white"
                >
                  Facebook Page
                </a>
                <a
                  href="https://x.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="TicketBari on X"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-900/10 bg-slate-900/[0.03] px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:border-teal-500/40 hover:text-slate-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-teal-400/50 dark:hover:text-white"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-3.5 w-3.5 fill-current"
                    aria-hidden="true"
                  >
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                  <span>X</span>
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-extrabold uppercase tracking-[0.22em] text-violet-700 dark:text-fuchsia-300">
              Payment Methods
            </h3>
            <div className="aurora-card inline-flex items-center gap-3 rounded-2xl px-4 py-3">
              <CreditCard className="h-5 w-5 text-violet-600 dark:text-fuchsia-300" />
              <span className="text-sm font-extrabold tracking-wider text-slate-900 dark:text-white">
                Stripe
              </span>
              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-slate-900/10 pt-6 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400 sm:flex-row">
          <span>© 2026 TicketBari. All rights reserved.</span>
          <span className="tracking-wide text-slate-400 dark:text-slate-500">
            Aurora Obsidian Motion Architecture
          </span>
        </div>
      </div>
    </footer>
  );
}