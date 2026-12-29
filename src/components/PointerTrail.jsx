"use client";

import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig, useSpring } from "framer-motion";

export default function PointerTrail() {
  const auraRef = useRef(null);
  const ringRef = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const auraX = useSpring(0, { stiffness: 90, damping: 24, mass: 0.7 });
  const auraY = useSpring(0, { stiffness: 90, damping: 24, mass: 0.7 });
  const ringX = useSpring(0, { stiffness: 320, damping: 28, mass: 0.4 });
  const ringY = useSpring(0, { stiffness: 320, damping: 28, mass: 0.4 });

  useEffect(() => {
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFinePointer || prefersReduced) return;

    setEnabled(true);

    let visible = false;

    const onMove = (e) => {
      auraX.set(e.clientX - 180);
      auraY.set(e.clientY - 180);
      ringX.set(e.clientX - 20);
      ringY.set(e.clientY - 20);

      if (!visible) {
        visible = true;
        if (auraRef.current) auraRef.current.style.opacity = "0.75";
        if (ringRef.current) ringRef.current.style.opacity = "1";
      }

      const target = e.target?.closest?.("a, button, [role='button'], input, select");
      setIsInteractive(Boolean(target));
    };

    const onDown = () => setIsPressed(true);
    const onUp = () => setIsPressed(false);

    const onLeave = () => {
      visible = false;
      setIsPressed(false);
      if (auraRef.current) auraRef.current.style.opacity = "0";
      if (ringRef.current) ringRef.current.style.opacity = "0";
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown, { passive: true });
    window.addEventListener("mouseup", onUp, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [auraX, auraY, ringX, ringY]);

  if (!enabled) return null;

  return (
    <MotionConfig reducedMotion="user">
      <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
        <motion.div
          ref={auraRef}
          style={{ x: auraX, y: auraY }}
          className="h-[360px] w-[360px] rounded-full opacity-0 blur-3xl transition-opacity duration-300"
          animate={{
            scale: isPressed ? 0.88 : isInteractive ? 1.18 : 1,
          }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          css={{}}
        >
          <div
            className="h-full w-full rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(168,85,247,0.28) 0%, rgba(236,72,153,0.16) 42%, rgba(45,212,191,0.12) 68%, transparent 78%)",
            }}
          />
        </motion.div>

        <motion.div
          ref={ringRef}
          style={{ x: ringX, y: ringY }}
          animate={{
            scale: isPressed ? 0.72 : isInteractive ? 1.65 : 1,
          }}
          transition={{ type: "spring", stiffness: 420, damping: 26 }}
          className="fixed top-0 left-0 flex h-10 w-10 items-center justify-center rounded-full border border-violet-500/65 opacity-0 shadow-[0_0_24px_rgba(168,85,247,0.32)] transition-opacity duration-150 dark:border-fuchsia-400/70"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-tr from-fuchsia-500 to-teal-300" />
        </motion.div>
      </div>
    </MotionConfig>
  );
}