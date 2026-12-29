"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function TicketBariLogo({
  size = 38,
  pulseKey = 0,
  className = "",
}) {
  const uid = useId().replace(/:/g, "");
  const gradId = `tb-pass-${uid}`;

  return (
    <motion.span
      key={`pass-${pulseKey}`}
      animate={
        pulseKey > 0
          ? { scale: [1, 1.1, 0.97, 1], y: [0, -2, 0] }
          : undefined
      }
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      style={{ width: size, height: size }}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center select-none",
        className
      )}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
        aria-label="TicketBari"
      >
        <defs>
          <linearGradient
            id={gradId}
            x1="8"
            y1="14"
            x2="56"
            y2="50"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#f43f5e" />
            <stop offset="55%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#2dd4bf" />
          </linearGradient>
        </defs>

        {/* Minimal perforated ticket silhouette */}
        <path
          d="M12 21C12 18.7909 13.7909 17 16 17H48C50.2091 17 52 18.7909 52 21V27C49.2386 27 47 29.2386 47 32C47 34.7614 49.2386 37 52 37V43C52 45.2091 50.2091 47 48 47H16C13.7909 47 12 45.2091 12 43V37C14.7614 37 17 34.7614 17 32C17 29.2386 14.7614 27 12 27V21Z"
          stroke={`url(#${gradId})`}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />

        {/* Route departure -> arrival arrow inside pass */}
        <path
          d="M23 32H41M35.5 26.5L41 32L35.5 37.5"
          stroke="#ffffff"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </motion.span>
  );
}