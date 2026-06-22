import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

/**
 * AnimatedNumber — counts from 0 to `value` once it enters view.
 * Supports formatting via `format` fn or `prefix`/`suffix`.
 */
const AnimatedNumber = ({
  value,
  duration = 1.8,
  prefix = "",
  suffix = "",
  format,
  className = "",
  testid,
}) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    const from = 0;
    const to = value;
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / (duration * 1000));
      // easeOutExpo
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setDisplay(from + (to - from) * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, duration]);

  const shown = format
    ? format(display)
    : Math.round(display).toLocaleString();

  return (
    <span
      ref={ref}
      data-testid={testid}
      className={className + " tabular-nums"}
    >
      {prefix}
      {shown}
      {suffix}
    </span>
  );
};

/**
 * RevealText — splits a string into words, then letters, and reveals them
 * with a masked y-translate stagger when the element enters the viewport.
 */
export const RevealText = ({
  children,
  as: Tag = "span",
  className = "",
  delay = 0,
  stagger = 0.022,
  duration = 0.9,
  testid,
}) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-20px" });
  const text = String(children);
  const words = text.split(" ");

  return (
    <Tag
      ref={ref}
      data-testid={testid}
      className={className}
      style={{ display: "inline" }}
    >
      {words.map((word, wi) => (
        <span
          key={wi}
          style={{
            display: "inline-block",
            overflow: "hidden",
            verticalAlign: "top",
            whiteSpace: "nowrap",
            marginRight: "0.28em",
            // The reveal mask needs enough vertical room for descenders (g, y, p, q).
            // Parent headlines use very tight line-heights (~0.94) which clip them
            // — pad bottom inside the mask, negate it outside so block layout is unchanged.
            lineHeight: 1.18,
            paddingBottom: "0.06em",
            marginBottom: "-0.24em",
          }}
        >
          {Array.from(word).map((ch, ci) => (
            <motion.span
              key={ci}
              style={{ display: "inline-block" }}
              initial={{ y: "120%" }}
              animate={inView ? { y: "0%" } : { y: "120%" }}
              transition={{
                duration,
                delay:
                  delay +
                  wi * (stagger * 1.5) +
                  ci * stagger,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {ch}
            </motion.span>
          ))}
        </span>
      ))}
    </Tag>
  );
};

export default AnimatedNumber;
