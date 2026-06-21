import React, { useMemo, useState, useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

/**
 * ChaosToOrderGraph
 *
 * Renders an SVG of N nodes. Two positional states:
 *   - "chaos": pseudo-random scattered positions
 *   - "order": positions on a structured radial / orbital grid
 *
 * The component animates between the two states using framer-motion.
 * Connection lines are drawn between nearby nodes in the "order" state,
 * and only flicker in faintly during chaos.
 *
 * Pure deterministic (seeded) so SSR/render is stable.
 */
const seededRand = (seed) => {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

const buildPositions = (count, width, height) => {
  const rand = seededRand(42);
  const chaos = [];
  const order = [];

  // chaos: scattered with bias toward edges
  for (let i = 0; i < count; i++) {
    chaos.push({
      x: rand() * width,
      y: rand() * height,
    });
  }

  // order: rings (orbital structure)
  const cx = width / 2;
  const cy = height / 2;
  const rings = [
    { r: Math.min(width, height) * 0.12, n: 1 },
    { r: Math.min(width, height) * 0.22, n: 8 },
    { r: Math.min(width, height) * 0.34, n: 14 },
    { r: Math.min(width, height) * 0.46, n: 20 },
  ];

  // central node first
  order.push({ x: cx, y: cy, ring: 0, idxInRing: 0 });
  let placed = 1;
  for (let r = 1; r < rings.length && placed < count; r++) {
    const { r: radius, n } = rings[r];
    for (let i = 0; i < n && placed < count; i++) {
      const angle = (i / n) * Math.PI * 2 + r * 0.18;
      order.push({
        x: cx + Math.cos(angle) * radius,
        y: cy + Math.sin(angle) * radius,
        ring: r,
        idxInRing: i,
      });
      placed++;
    }
  }
  // top up if needed
  while (order.length < count) {
    order.push({ x: cx, y: cy, ring: 0, idxInRing: 0 });
  }

  // edges only in "order" — connect each non-center node to:
  //  (1) the central node (subtle)
  //  (2) its two neighbors on the same ring
  const edges = [];
  for (let i = 1; i < count; i++) {
    edges.push({ a: 0, b: i, weight: 0.18 });
  }
  // ring neighbors
  const ringMap = {};
  order.forEach((p, i) => {
    if (!ringMap[p.ring]) ringMap[p.ring] = [];
    ringMap[p.ring].push(i);
  });
  Object.values(ringMap).forEach((arr) => {
    if (arr.length < 2) return;
    arr.forEach((idx, i) => {
      const next = arr[(i + 1) % arr.length];
      edges.push({ a: idx, b: next, weight: 0.45 });
    });
  });

  return { chaos, order, edges };
};

const ChaosToOrderGraph = ({
  width = 720,
  height = 720,
  nodeCount = 42,
  intensity = 1,
}) => {
  const ref = useRef(null);
  const [positions] = useState(() =>
    buildPositions(nodeCount, width, height),
  );

  // Drive progress 0->1 from "in view" scroll
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  // We want chaos at the very start, snapping to order quickly as the hero enters view
  const order = useTransform(scrollYProgress, [0.0, 0.32], [0, 1]);
  const [orderValue, setOrderValue] = useState(0);

  useEffect(() => {
    return order.on("change", (v) => setOrderValue(v));
  }, [order]);

  // also auto-trigger order on mount with a slight delay for "wow"
  const [autoOrder, setAutoOrder] = useState(0);
  useEffect(() => {
    const id = setTimeout(() => setAutoOrder(1), 600);
    return () => clearTimeout(id);
  }, []);

  const t = Math.max(orderValue, autoOrder) * intensity;

  // lerp helper
  const lerp = (a, b, k) => a + (b - a) * k;

  const merged = useMemo(() => {
    return positions.chaos.map((c, i) => {
      const o = positions.order[i] || c;
      return {
        x: lerp(c.x, o.x, t),
        y: lerp(c.y, o.y, t),
      };
    });
  }, [positions, t]);

  return (
    <div
      ref={ref}
      data-testid="chaos-to-order-graph"
      className="relative w-full h-full"
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-full"
      >
        <defs>
          <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#d4af37" stopOpacity="0" />
            <stop offset="50%" stopColor="#d4af37" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#d4af37" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* connection lines - fade in with order */}
        <g style={{ opacity: t }}>
          {positions.edges.map((e, i) => {
            const a = merged[e.a];
            const b = merged[e.b];
            if (!a || !b) return null;
            return (
              <line
                key={i}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="rgba(212,175,55,0.35)"
                strokeWidth={e.weight}
              />
            );
          })}
        </g>

        {/* center halo - appears with order */}
        <circle
          cx={width / 2}
          cy={height / 2}
          r={48 + t * 16}
          fill="url(#nodeGlow)"
          style={{ opacity: t * 0.9 }}
        />

        {/* nodes */}
        {merged.map((p, i) => {
          const isCenter = i === 0;
          const r = isCenter ? 5 : 2.2 + Math.sin(i * 1.3) * 0.6;
          return (
            <g key={i}>
              <circle
                cx={p.x}
                cy={p.y}
                r={r + 4}
                fill="#fbbf24"
                opacity={isCenter ? 0.18 + t * 0.2 : 0.04 + t * 0.08}
              />
              <circle
                cx={p.x}
                cy={p.y}
                r={r}
                fill={isCenter ? "#fbbf24" : t > 0.5 ? "#fbbf24" : "#71717a"}
                opacity={isCenter ? 1 : 0.55 + t * 0.45}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export default ChaosToOrderGraph;
