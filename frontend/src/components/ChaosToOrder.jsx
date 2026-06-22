import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

/**
 * ChaosToOrder — dot-particle scrollytelling.
 *
 * A pinned canvas with ~520 particles cycles through five choreographed stages
 * as the visitor scrolls 5 viewport heights of content:
 *
 *   0.00 - 0.18  Dust          — pure Brownian chaos
 *   0.18 - 0.36  Drift         — particles attracted to a faint axis
 *   0.36 - 0.56  Cluster       — coalescing clouds form
 *   0.56 - 0.78  Constellation — particles fly to orbital ring positions
 *   0.78 - 1.00  Order         — orbital rings spin in geometric harmony, links draw
 *
 * Editorial copy crossfades by stage on the right. Stage markers + entropy
 * read out at the edges.
 */

const STAGES = [
  {
    name: "Dust",
    n: "I",
    quote: "In the beginning, every signal is an island.",
    body: "Spreadsheets. Tickets. Regulator emails. Audit findings. Each scattered, each unowned.",
  },
  {
    name: "Drift",
    n: "II",
    quote: "Then something begins to listen.",
    body: "The agent observes operator decisions. Patterns drift across the field. The first axes of meaning emerge.",
  },
  {
    name: "Cluster",
    n: "III",
    quote: "Belief begins to coalesce.",
    body: "Counterparties, controls, obligations — once orphan tokens — bind to one another with provenance and weight.",
  },
  {
    name: "Constellation",
    n: "IV",
    quote: "A structure surfaces.",
    body: "Knowledge takes orbit around the operator. Every prior judgment becomes a node. Every override, a new edge.",
  },
  {
    name: "Order",
    n: "V",
    quote: "Chaos becomes a system of record.",
    body: "What was loose becomes lineage. What was tribal becomes typed. What was noise becomes a control you can audit.",
  },
];

const mulberry = (seed) => {
  let t = seed;
  return () => {
    t |= 0;
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
};

const PARTICLE_COUNT = 520;

const buildParticles = (w, h) => {
  const rand = mulberry(7);
  const cx = w / 2;
  const cy = h / 2;
  const parts = [];

  // Orbital rings (stage V)
  const rings = [
    { r: Math.min(w, h) * 0.085, n: 1 },
    { r: Math.min(w, h) * 0.16, n: 14 },
    { r: Math.min(w, h) * 0.24, n: 28 },
    { r: Math.min(w, h) * 0.33, n: 44 },
    { r: Math.min(w, h) * 0.41, n: 72 },
    { r: Math.min(w, h) * 0.5, n: 112 },
  ];
  const totalRingSlots = rings.reduce((s, r) => s + r.n, 0);

  // Cluster centers (stage III)
  const clusterCenters = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2;
    return { x: cx + Math.cos(a) * w * 0.22, y: cy + Math.sin(a) * h * 0.22 };
  });

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const dust = { x: rand() * w, y: rand() * h };
    const drift = {
      x: cx + (rand() - 0.5) * w * 0.9,
      y: cy + (rand() - 0.5) * h * 0.18,
    };
    const cluster = clusterCenters[i % clusterCenters.length];
    const cAngle = rand() * Math.PI * 2;
    const cRadius = Math.pow(rand(), 1.6) * Math.min(w, h) * 0.09;
    const clusterT = {
      x: cluster.x + Math.cos(cAngle) * cRadius,
      y: cluster.y + Math.sin(cAngle) * cRadius,
    };

    const ringIdx =
      i < totalRingSlots
        ? rings.findIndex((r, idx) => {
            const before = rings
              .slice(0, idx)
              .reduce((s, x) => s + x.n, 0);
            return i >= before && i < before + r.n;
          })
        : rings.length - 1;
    const ring = rings[ringIdx];
    const beforeCount = rings
      .slice(0, ringIdx)
      .reduce((s, r) => s + r.n, 0);
    const slot = i - beforeCount;
    const angle = (slot / ring.n) * Math.PI * 2 + ringIdx * 0.18;
    const orderT = {
      x: cx + Math.cos(angle) * ring.r,
      y: cy + Math.sin(angle) * ring.r,
    };

    parts.push({
      dust,
      drift,
      cluster: clusterT,
      order: orderT,
      ring: ringIdx,
      seed: rand(),
    });
  }

  // Edges along rings + spokes
  const edges = [];
  rings.forEach((ring, ri) => {
    const before = rings.slice(0, ri).reduce((s, r) => s + r.n, 0);
    for (let i = 0; i < ring.n; i++) {
      const a = before + i;
      const b = before + ((i + 1) % ring.n);
      edges.push({ a, b, ring: ri });
    }
  });
  for (let r = 1; r < rings.length; r++) {
    const before = rings.slice(0, r).reduce((s, x) => s + x.n, 0);
    for (let i = 0; i < rings[r].n; i += Math.max(1, Math.floor(rings[r].n / 8))) {
      edges.push({ a: 0, b: before + i, ring: r, spoke: true });
    }
  }

  return { parts, edges };
};

const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const ChaosToOrder = () => {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const stateRef = useRef({ progress: 0, particles: null, edges: null });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const [stageIdx, setStageIdx] = useState(0);

  useEffect(() => {
    return scrollYProgress.on("change", (v) => {
      stateRef.current.progress = v;
      const idx = Math.min(STAGES.length - 1, Math.floor(v * STAGES.length));
      setStageIdx(idx);
    });
  }, [scrollYProgress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let dpr = Math.min(2, window.devicePixelRatio || 1);
    let w = 0;
    let h = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const built = buildParticles(w, h);
      stateRef.current.particles = built.parts;
      stateRef.current.edges = built.edges;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let raf;
    const draw = (time) => {
      const t = stateRef.current.progress;
      const parts = stateRef.current.particles;
      const edges = stateRef.current.edges;
      if (!parts) return;

      ctx.fillStyle = "rgba(5, 4, 2, 1)";
      ctx.fillRect(0, 0, w, h);

      const wDust = 1 - smoothstep(0.05, 0.22, t);
      const wDrift = smoothstep(0.1, 0.3, t) * (1 - smoothstep(0.3, 0.45, t));
      const wCluster = smoothstep(0.32, 0.5, t) * (1 - smoothstep(0.5, 0.62, t));
      const wConst = smoothstep(0.5, 0.7, t) * (1 - smoothstep(0.78, 0.88, t));
      const wOrder = smoothstep(0.7, 0.88, t);

      const wSum = wDust + wDrift + wCluster + wConst + wOrder || 1;

      const rot = smoothstep(0.78, 1.0, t) * 0.15 * Math.sin(time * 0.0002);
      const cx = w / 2;
      const cy = h / 2;

      const edgeStrength = smoothstep(0.55, 0.95, t);
      if (edgeStrength > 0.02) {
        ctx.lineWidth = 0.4;
        for (let i = 0; i < edges.length; i++) {
          const e = edges[i];
          const a = parts[e.a];
          const b = parts[e.b];
          if (!a || !b) continue;
          const ax = a._x;
          const ay = a._y;
          const bx = b._x;
          const by = b._y;
          if (ax === undefined) continue;
          const alpha = (e.spoke ? 0.08 : 0.22) * edgeStrength;
          ctx.strokeStyle = `rgba(212, 175, 55, ${alpha})`;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }
      }

      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];

        const wobbleAmp = lerp(8, 0.4, smoothstep(0.05, 0.85, t));
        const wob = Math.sin(time * 0.0008 + p.seed * 25) * wobbleAmp;
        const wob2 = Math.cos(time * 0.0011 + p.seed * 18) * wobbleAmp;

        const tx =
          (p.dust.x * wDust +
            p.drift.x * wDrift +
            p.cluster.x * wCluster +
            p.order.x * wConst +
            p.order.x * wOrder) /
            wSum +
          wob;
        const ty =
          (p.dust.y * wDust +
            p.drift.y * wDrift +
            p.cluster.y * wCluster +
            p.order.y * wConst +
            p.order.y * wOrder) /
            wSum +
          wob2;

        let fx = tx;
        let fy = ty;
        if (rot !== 0) {
          const dx = tx - cx;
          const dy = ty - cy;
          const cr = Math.cos(rot);
          const sr = Math.sin(rot);
          fx = cx + dx * cr - dy * sr;
          fy = cy + dx * sr + dy * cr;
        }

        p._x = fx;
        p._y = fy;

        const isInner = p.ring <= 2;
        const baseR = isInner ? 1.2 : 0.9;
        const glow = 0.35 + 0.65 * smoothstep(0.5, 1.0, t);
        const dustGlow = 0.25 + 0.4 * (1 - smoothstep(0.0, 0.5, t));

        const haloA = (isInner ? 0.18 : 0.06) * (glow + dustGlow) * 0.7;
        const haloR = baseR * 4;
        ctx.fillStyle = `rgba(251, 191, 36, ${haloA})`;
        ctx.beginPath();
        ctx.arc(fx, fy, haloR, 0, Math.PI * 2);
        ctx.fill();

        const isGold = t > 0.55 && p.ring <= 4;
        ctx.fillStyle = isGold
          ? `rgba(251, 191, 36, ${0.85 + 0.15 * glow})`
          : `rgba(228, 228, 231, ${0.55 + 0.35 * glow})`;
        ctx.beginPath();
        ctx.arc(fx, fy, baseR + (isInner ? 0.5 : 0), 0, Math.PI * 2);
        ctx.fill();
      }

      const coreAlpha = smoothstep(0.55, 1, t);
      if (coreAlpha > 0.01) {
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 90);
        grad.addColorStop(0, `rgba(251, 191, 36, ${0.45 * coreAlpha})`);
        grad.addColorStop(1, "rgba(251, 191, 36, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, 90, 0, Math.PI * 2);
        ctx.fill();
      }

      const vg = ctx.createRadialGradient(
        cx,
        cy,
        Math.min(w, h) * 0.15,
        cx,
        cy,
        Math.max(w, h) * 0.75,
      );
      vg.addColorStop(0, "rgba(5,4,2,0)");
      vg.addColorStop(1, "rgba(5,4,2,0.8)");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);
    };

    // Pause RAF when canvas is off-screen or tab is hidden.
    let visible = true;
    let running = false;
    const start = () => {
      if (running || !visible || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(function loop(t) {
        if (!visible || document.hidden) { running = false; return; }
        draw(t);
        if (visible && !document.hidden) {
          raf = requestAnimationFrame(loop);
        } else {
          running = false;
        }
      });
    };
    start();

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(canvas);

    const onVis = () => {
      if (!document.hidden) start();
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      ro.disconnect();
    };
  }, []);

  const progressW = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section
      id="chaos-to-order"
      ref={sectionRef}
      data-testid="chaos-to-order-section"
      className="relative bg-[#050402]"
      style={{ height: "520vh" }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          data-testid="chaos-canvas"
          className="absolute inset-0 h-full w-full"
        />

        <div className="absolute top-24 left-1/2 -translate-x-1/2 h-px w-[280px] bg-white/10 overflow-hidden hidden md:block">
          <motion.div
            style={{ width: progressW }}
            className="h-full bg-amber-400"
          />
        </div>

        <div className="absolute top-24 left-6 md:left-12 flex items-center gap-3 text-zinc-400 mix-blend-difference">
          <span className="h-2 w-2 rounded-full bg-amber-400 node-pulse" />
          <span className="section-label">Chapter · Chaos → Order</span>
        </div>

        <div className="absolute top-24 right-6 md:right-12 flex items-baseline gap-2 mix-blend-difference">
          <span className="font-display text-5xl text-white tabular-nums">
            {String(stageIdx + 1).padStart(2, "0")}
          </span>
          <span className="font-mono eyebrow-luxe text-[11px] uppercase tracking-[0.22em] text-zinc-400">
            / 0{STAGES.length}
          </span>
        </div>

        <div className="absolute inset-0 flex items-end md:items-center justify-center pb-24 md:pb-0 pointer-events-none px-6">
          <div className="max-w-4xl text-center relative">
            {STAGES.map((s, i) => (
              <motion.div
                key={s.name}
                initial={false}
                animate={{
                  opacity: i === stageIdx ? 1 : 0,
                  y: i === stageIdx ? 0 : 16,
                  filter: i === stageIdx ? "blur(0px)" : "blur(6px)",
                }}
                transition={{
                  duration: 1.2,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{
                  position: i === 0 ? "relative" : "absolute",
                  inset: i === 0 ? undefined : 0,
                  pointerEvents: "none",
                }}
              >
                <div className="flex items-center justify-center gap-3 mb-6 text-zinc-400">
                  <span className="font-mono eyebrow-luxe text-[11px] uppercase tracking-[0.28em]">
                    Stage {s.n}
                  </span>
                  <span className="h-px w-12 bg-amber-400/60" />
                  <span className="font-mono eyebrow-luxe text-[11px] uppercase tracking-[0.28em] text-amber-300">
                    {s.name}
                  </span>
                </div>
                <h2
                  data-testid={`chaos-stage-${i}-quote`}
                  className="font-zodiak font-headline hero-headline-luxe text-balance text-[42px] md:text-[68px] lg:text-[80px] leading-[1.02] tracking-[-0.004em] text-[#F1EADD]"
                  style={{ fontWeight: 400 }}
                >
                  <span className="italic text-[#F1EADD]/85">
                    {s.quote.split(" ").slice(0, -2).join(" ")}
                  </span>{" "}
                  <span className="text-[#F1EADD]">
                    {s.quote.split(" ").slice(-2).join(" ")}
                  </span>
                </h2>
                <p className="mt-6 max-w-xl mx-auto text-zinc-400 text-base md:text-lg leading-relaxed">
                  {s.body}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-6 mix-blend-difference">
          {STAGES.map((s, i) => (
            <div
              key={s.name}
              className="flex items-center gap-2"
              data-testid={`chaos-stage-marker-${i}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full transition-all duration-700 ${
                  i <= stageIdx ? "bg-amber-400" : "bg-zinc-700"
                }`}
              />
              <span
                className={`hidden md:inline font-mono text-[10px] uppercase tracking-[0.22em] transition-colors duration-700 ${
                  i === stageIdx
                    ? "text-amber-300"
                    : i < stageIdx
                      ? "text-zinc-300"
                      : "text-zinc-600"
                }`}
              >
                {s.name}
              </span>
            </div>
          ))}
        </div>

        <div className="hidden md:flex absolute bottom-24 right-6 md:right-12 flex-col items-end gap-2 mix-blend-difference">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
            Scroll
          </span>
          <span className="h-12 w-px bg-gradient-to-b from-amber-400 to-transparent" />
        </div>
      </div>
    </section>
  );
};

export default ChaosToOrder;
