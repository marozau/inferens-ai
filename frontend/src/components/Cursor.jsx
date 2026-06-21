import React, { useEffect, useRef, useState } from "react";

/**
 * Luxury custom cursor.
 *
 * - A tiny "core" dot that follows the mouse with no delay
 * - A wider "halo" ring that lags behind with a spring easing
 * - Halo expands when over any [data-magnetic] / button / a element
 * - Renders nothing on touch devices
 */
const Cursor = () => {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    // disable on touch
    if (typeof window === "undefined") return;
    const isTouch =
      "ontouchstart" in window || navigator.maxTouchPoints > 0;
    if (isTouch) return;
    setEnabled(true);

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;

    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }
    };

    const onOver = (e) => {
      const t = e.target.closest(
        "a, button, [data-magnetic], input, textarea, [role='button']",
      );
      if (!ringRef.current) return;
      if (t) {
        ringRef.current.classList.add("cursor-ring--active");
      } else {
        ringRef.current.classList.remove("cursor-ring--active");
      }
    };

    let rafId;
    const tick = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseover", onOver);
    document.documentElement.classList.add("has-custom-cursor");
    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      document.documentElement.classList.remove("has-custom-cursor");
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        data-testid="cursor-ring"
        className="cursor-ring pointer-events-none fixed z-[9999] h-9 w-9 rounded-full border border-white/30 mix-blend-difference top-0 left-0"
        style={{ transition: "width 0.4s, height 0.4s, border-color 0.4s" }}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        data-testid="cursor-dot"
        className="pointer-events-none fixed z-[9999] h-1 w-1 rounded-full bg-amber-400 top-0 left-0"
      />
    </>
  );
};

export default Cursor;
