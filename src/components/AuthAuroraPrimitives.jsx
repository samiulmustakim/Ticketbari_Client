"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";

const PALETTE = ["#d946ef", "#7c3aed", "#06b6d4", "#14b8a6", "#f59e0b"];

export function KineticWord({ text, hovered = false, className = "" }) {
  const chars = Array.from(text);

  return (
    <span className={`inline-flex items-center select-none ${className}`}>
      {chars.map((ch, i) => {
        const color = PALETTE[i % PALETTE.length];
        return (
          <motion.span
            key={i}
            initial={false}
            animate={
              hovered
                ? { y: -3, scale: 1.12, color }
                : { y: 0, scale: 1, color: "currentColor" }
            }
            transition={{
              type: "spring",
              stiffness: 460,
              damping: 24,
              delay: hovered ? i * 0.018 : 0,
            }}
            className="inline-block whitespace-pre will-change-transform"
          >
            {ch}
          </motion.span>
        );
      })}
    </span>
  );
}

export function OrbitingRim({
  children,
  roundedClass = "rounded-[2rem]",
  className = "",
  speed = 11,
}) {
  const ref = useRef(null);
  const [glow, setGlow] = useState({ x: 50, y: 50, active: false });

  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setGlow({
      x: Math.round(((e.clientX - r.left) / r.width) * 100),
      y: Math.round(((e.clientY - r.top) / r.height) * 100),
      active: true,
    });
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={() => setGlow((g) => ({ ...g, active: false }))}
      className={`relative overflow-hidden p-[2px] shadow-[0_24px_70px_-18px_rgba(109,40,217,0.28)] dark:shadow-[0_26px_78px_-16px_rgba(168,85,247,0.58)] ${roundedClass} ${className}`}
    >
      <motion.div
        aria-hidden="true"
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: speed, ease: "linear" }}
        style={{
          background:
            "conic-gradient(from 0deg, #ec4899, #8b5cf6, #06b6d4, #10b981, #f59e0b, #ec4899)",
        }}
        className="pointer-events-none absolute -inset-[140%] opacity-80 dark:opacity-95"
      />

      <div
        aria-hidden="true"
        style={{
          opacity: glow.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${glow.x}% ${glow.y}%, rgba(255,255,255,0.88), rgba(217,70,239,0.55) 42%, transparent 76%)`,
        }}
        className="pointer-events-none absolute inset-0 mix-blend-overlay transition-opacity duration-200"
      />

      <div className={`relative z-10 h-full w-full ${roundedClass}`}>
        {children}
      </div>
    </div>
  );
}

export function UltraAuthCard({ children, className = "" }) {
  const ref = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, x: 50, y: 25, active: false });

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setTilt({
      rx: (0.5 - py) * 6,
      ry: (px - 0.5) * 7,
      x: Math.round(px * 100),
      y: Math.round(py * 100),
      active: true,
    });
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={() =>
        setTilt({ rx: 0, ry: 0, x: 50, y: 25, active: false })
      }
      initial={{ opacity: 0, y: 28, scale: 0.97 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        rotateX: tilt.rx,
        rotateY: tilt.ry,
      }}
      transition={{
        opacity: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
        y: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
        rotateX: { type: "spring", stiffness: 260, damping: 26 },
        rotateY: { type: "spring", stiffness: 260, damping: 26 },
      }}
      style={{ transformPerspective: 1100 }}
      className={`w-full max-w-md ${className}`}
    >
      <OrbitingRim roundedClass="rounded-[2.2rem]" speed={12}>
        <div className="relative overflow-hidden rounded-[2.2rem] border border-slate-200/80 bg-white/95 p-7 text-slate-900 backdrop-blur-2xl sm:p-9 dark:border-white/10 dark:bg-[#080417]/95 dark:text-white">
          <div
            aria-hidden="true"
            style={{
              background: `radial-gradient(360px circle at ${tilt.x}% ${tilt.y}%, rgba(217,70,239,0.14), rgba(6,182,212,0.08) 45%, transparent 75%)`,
            }}
            className="pointer-events-none absolute inset-0 transition-all duration-300 dark:opacity-100"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-fuchsia-500/12 blur-3xl dark:bg-fuchsia-500/20"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 h-56 w-56 rounded-full bg-teal-400/14 blur-3xl dark:bg-cyan-500/18"
          />
          <div className="relative z-10">{children}</div>
        </div>
      </OrbitingRim>
    </motion.div>
  );
}