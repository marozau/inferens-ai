import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll } from "framer-motion";
import GeodesicChaos from "@/components/GeodesicChaos";

/**
 * ChaosToOrder — pinned scrollytelling.
 *
 * The WebGL geodesic chaos→order visual (shared component) is driven by the
 * section's scroll progress. As the visitor scrolls through 5 viewport-heights
 * of pinned content, the particles cycle from a turbulent nebula into a
 * fully-formed knowledge graph. Editorial copy crossfades by stage.
 *
 * 0.00 - 0.18  Dust           — pure chaos
 * 0.18 - 0.36  Drift          — particles begin to listen
 * 0.36 - 0.58  Cluster        — beliefs coalesce
 * 0.58 - 0.80  Constellation  — structure surfaces
 * 0.80 - 1.00  Order          — chaos becomes a system of record
 */
const STAGES = [
  {
    name: "Dust",
    n: "I",
    quote: "In the beginning, every signal is an island.",
    body:
      "Spreadsheets. Tickets. Regulator emails. Audit findings. Each scattered, each unowned.",
  },
  {
    name: "Drift",
    n: "II",
    quote: "Then something begins to listen.",
    body:
      "The agent observes operator decisions. Patterns drift across the field. The first axes of meaning emerge.",
  },
  {
    name: "Cluster",
    n: "III",
    quote: "Belief begins to coalesce.",
    body:
      "Counterparties, controls, obligations — once orphan tokens — bind to one another with provenance and weight.",
  },
  {
    name: "Constellation",
    n: "IV",
    quote: "A structure surfaces.",
    body:
      "Knowledge takes orbit around the operator. Every prior judgment becomes a node. Every override, a new edge.",
  },
  {
    name: "Order",
    n: "V",
    quote: "Chaos becomes a system of record.",
    body:
      "What was loose becomes lineage. What was tribal becomes typed. What was noise becomes a control you can audit.",
  },
];

const ChaosToOrder = () => {
  const sectionRef = useRef(null);
  const geoRef = useRef(null);
  const [stageIdx, setStageIdx] = useState(0);
  const [pct, setPct] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Feed scroll progress into the Three.js component every frame change
  useEffect(() => {
    return scrollYProgress.on("change", (v) => {
      if (geoRef.current) geoRef.current.setProgress(v);
      setPct(v);
      const idx = Math.min(STAGES.length - 1, Math.floor(v * STAGES.length));
      setStageIdx(idx);
    });
  }, [scrollYProgress]);

  return (
    <section
      id="chaos-to-order"
      ref={sectionRef}
      data-testid="chaos-to-order-section"
      className="relative bg-[#09090b]"
      style={{ height: "520vh" }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* WebGL geodesic backdrop */}
        <div className="absolute inset-0" data-testid="chaos-canvas">
          <GeodesicChaos ref={geoRef} initialProgress={0} />
        </div>
        {/* Soft vignette over the WebGL */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(9,9,11,0.55)_85%)]" />

        {/* progress rail */}
        <div className="absolute top-24 left-1/2 -translate-x-1/2 h-px w-[280px] bg-white/10 overflow-hidden hidden md:block">
          <div
            style={{ width: `${pct * 100}%` }}
            className="h-full bg-amber-400 transition-[width] duration-100"
          />
        </div>

        {/* top-left label */}
        <div className="absolute top-24 left-6 md:left-12 flex items-center gap-3 text-zinc-400 mix-blend-difference">
          <span className="h-2 w-2 rounded-full bg-amber-400 node-pulse" />
          <span className="section-label">Chapter · Chaos → Order</span>
        </div>

        {/* stage counter top right */}
        <div className="absolute top-24 right-6 md:right-12 flex items-baseline gap-2 mix-blend-difference">
          <span className="font-display text-5xl text-white tabular-nums">
            {String(stageIdx + 1).padStart(2, "0")}
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-400">
            / 0{STAGES.length}
          </span>
        </div>

        {/* editorial copy crossfade */}
        <div className="absolute inset-0 flex items-end md:items-center justify-center pb-24 md:pb-0 pointer-events-none px-6">
          <div className="max-w-4xl text-center relative">
            {STAGES.map((s, i) => (
              <motion.div
                key={s.name}
                initial={false}
                animate={{
                  opacity: i === stageIdx ? 1 : 0,
                  y: i === stageIdx ? 0 : 16,
                  filter:
                    i === stageIdx ? "blur(0px)" : "blur(6px)",
                }}
                transition={{
                  duration: 1.1,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{
                  position: i === 0 ? "relative" : "absolute",
                  inset: i === 0 ? undefined : 0,
                  pointerEvents: "none",
                }}
              >
                <div className="flex items-center justify-center gap-3 mb-6 text-zinc-400">
                  <span className="font-mono text-[11px] uppercase tracking-[0.28em]">
                    Stage {s.n}
                  </span>
                  <span className="h-px w-12 bg-amber-400/60" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-amber-300">
                    {s.name}
                  </span>
                </div>
                <h2
                  data-testid={`chaos-stage-${i}-quote`}
                  className="font-display text-3xl md:text-5xl lg:text-6xl text-white leading-[1.05] tracking-tight text-balance"
                >
                  <span className="italic text-zinc-200">
                    {s.quote.split(" ").slice(0, -2).join(" ")}
                  </span>{" "}
                  <span className="text-white">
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

        {/* stage rail bottom */}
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

        {/* scroll hint */}
        <div className="absolute bottom-24 right-6 md:right-12 flex flex-col items-end gap-2 mix-blend-difference">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
            Scroll
          </span>
          <span className="h-12 w-px bg-gradient-to-b from-amber-400 to-transparent" />
        </div>

        {/* live telemetry mini-panel (bottom-left) */}
        <div className="absolute bottom-10 left-6 md:left-12 mix-blend-difference hidden md:block">
          <div className="flex items-center gap-3 text-zinc-400">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em]">
              Entropy
            </span>
            <span className="font-mono text-[10px] tabular-nums text-amber-300">
              {Math.max(7.8, 99.2 - pct * 91.4).toFixed(1)}%
            </span>
            <span className="w-20 h-px bg-white/10 relative overflow-hidden">
              <span
                className="absolute inset-y-0 left-0 bg-amber-400"
                style={{ width: `${Math.max(7.8, 99.2 - pct * 91.4)}%` }}
              />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ChaosToOrder;
