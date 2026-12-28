"use client";

import { useEffect, useRef, useState } from "react";

export default function PointerTrail() {
  const auraRef = useRef(null);
  const ringRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFinePointer || prefersReduced) return;

    setEnabled(true);

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let auraX = mouseX;
    let auraY = mouseY;
    let ringX = mouseX;
    let ringY = mouseY;
    let isInteractive = false;
    let visible = false;
    let rafId;

    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      visible = true;

      const target = e.target?.closest?.("a, button, [role='button'], input, select");
      isInteractive = Boolean(target);
    };

    const onLeave = () => {
      visible = false;
    };

    const animate = () => {
      auraX += (mouseX - auraX) * 0.08;
      auraY += (mouseY - auraY) * 0.08;
      ringX += (mouseX - ringX) * 0.22;
      ringY += (mouseY - ringY) * 0.22;

      const opacity = visible ? "1" : "0";

      if (auraRef.current) {
        auraRef.current.style.transform = `translate3d(${auraX - 150}px, ${auraY - 150}px, 0)`;
        auraRef.current.style.opacity = visible ? "0.55" : "0";
      }

      if (ringRef.current) {
        const scale = isInteractive ? 1.55 : 1;
        ringRef.current.style.transform = `translate3d(${ringX - 18}px, ${ringY - 18}px, 0) scale(${scale})`;
        ringRef.current.style.opacity = opacity;
      }

      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
      <div
        ref={auraRef}
        className="w-[300px] h-[300px] rounded-full opacity-0 transition-opacity duration-300 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(20,184,166,0.22) 0%, rgba(245,158,11,0.10) 45%, transparent 72%)",
        }}
      />
      <div
        ref={ringRef}
        className="fixed top-0 left-0 w-9 h-9 rounded-full border border-teal-500/60 dark:border-teal-300/60 opacity-0 transition-[opacity,transform] duration-150 shadow-[0_0_20px_rgba(20,184,166,0.25)]"
      />
    </div>
  );
}