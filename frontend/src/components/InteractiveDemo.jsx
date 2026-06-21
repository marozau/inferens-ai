import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Brain, Cpu, ScrollText, ShieldCheck } from "lucide-react";

const PROMPTS = [
  {
    id: "p1",
    user: "Verify AML status for Entity 'Northbridge Holdings' and cross-reference against the EU AI Act Art. 6 high-risk classification.",
    tags: ["AML", "EU AI Act", "Risk Tiering"],
    steps: [
      "Resolving 4,318 KYC docs · 12 jurisdictions",
      "Linking ownership chain → 3 SPVs",
      "Mapping Art. 6 obligations to control set",
      "Composing audit-grade memo ✓",
    ],
    activeNodes: [1, 3, 5, 8, 11, 14, 17, 19, 22, 24],
  },
  {
    id: "p2",
    user: "Reconcile new MiCA disclosures with Q3 trading reports across the Helix subsidiary.",
    tags: ["MiCA", "Disclosures", "Reconciliation"],
    steps: [
      "Indexing 1,204 trade slips",
      "Diff against current MiCA template v2.3",
      "Flagging 7 inconsistent reporting fields",
      "Drafting remediation playbook ✓",
    ],
    activeNodes: [2, 4, 6, 9, 12, 16, 18, 21, 25, 28],
  },
  {
    id: "p3",
    user: "Audit our model registry for SR 11-7 lineage gaps and propose remediations.",
    tags: ["SR 11-7", "Model Risk", "Lineage"],
    steps: [
      "Scanning 312 registered models",
      "Tracing data lineage · 18 sources",
      "Detecting 4 ungoverned drift events",
      "Issuing prioritised owner queue ✓",
    ],
    activeNodes: [0, 3, 7, 10, 13, 15, 20, 23, 26, 27],
  },
];

const NODE_LAYOUT = (() => {
  const cx = 220;
  const cy = 220;
  const rings = [
    { r: 0, n: 1 },
    { r: 70, n: 8 },
    { r: 130, n: 12 },
    { r: 190, n: 10 },
  ];
  const nodes = [];
  rings.forEach((ring, ri) => {
    if (ring.r === 0) {
      nodes.push({ x: cx, y: cy, ring: ri });
      return;
    }
    for (let i = 0; i < ring.n; i++) {
      const angle = (i / ring.n) * Math.PI * 2 + ri * 0.32;
      nodes.push({
        x: cx + Math.cos(angle) * ring.r,
        y: cy + Math.sin(angle) * ring.r,
        ring: ri,
      });
    }
  });
  return nodes;
})();

const InteractiveDemo = () => {
  const [activePromptIdx, setActivePromptIdx] = useState(0);
  const [typed, setTyped] = useState("");
  const [stepIdx, setStepIdx] = useState(0);
  const [activeNodes, setActiveNodes] = useState(new Set());
  const typingTimerRef = useRef(null);
  const stepTimerRef = useRef(null);

  const prompt = PROMPTS[activePromptIdx];

  // Typing loop
  useEffect(() => {
    setTyped("");
    setStepIdx(0);
    setActiveNodes(new Set());
    let i = 0;
    typingTimerRef.current = setInterval(() => {
      i += 1;
      setTyped(prompt.user.slice(0, i));
      // Light up nodes progressively based on chars typed
      const ratio = i / prompt.user.length;
      const lightCount = Math.floor(ratio * prompt.activeNodes.length);
      setActiveNodes(new Set(prompt.activeNodes.slice(0, lightCount)));
      if (i >= prompt.user.length) {
        clearInterval(typingTimerRef.current);
      }
    }, 28);
    return () => clearInterval(typingTimerRef.current);
  }, [activePromptIdx, prompt.user, prompt.activeNodes]);

  // Steps loop after typing
  useEffect(() => {
    if (typed.length < prompt.user.length) return;
    let s = 0;
    setStepIdx(0);
    stepTimerRef.current = setInterval(() => {
      s += 1;
      setStepIdx(s);
      if (s >= prompt.steps.length) {
        clearInterval(stepTimerRef.current);
        // Auto-advance to next prompt after a pause
        setTimeout(() => {
          setActivePromptIdx((idx) => (idx + 1) % PROMPTS.length);
        }, 2200);
      }
    }, 900);
    return () => clearInterval(stepTimerRef.current);
  }, [typed, prompt]);

  const lines = [];
  // Build edges between active nodes (sequential)
  const activeArr = prompt.activeNodes.slice(0, activeNodes.size);
  for (let i = 1; i < activeArr.length; i++) {
    lines.push({ a: activeArr[i - 1], b: activeArr[i] });
  }
  // Also connect them back to center
  activeArr.forEach((idx) => {
    if (idx !== 0) lines.push({ a: 0, b: idx });
  });

  return (
    <section
      id="interaction"
      data-testid="demo-section"
      className="relative py-28 md:py-40 border-t border-white/5"
    >
      <div className="editorial-container">
        <div className="grid grid-cols-12 gap-y-12 gap-x-8 items-center">
          {/* Left: heading + chat */}
          <div className="col-span-12 lg:col-span-6">
            <div className="flex items-center gap-3 mb-6">
              <Sparkles size={14} strokeWidth={1.5} className="text-amber-400" />
              <span className="section-label">The learning agent</span>
            </div>
            <h2 className="font-display text-balance text-4xl md:text-5xl lg:text-6xl leading-[1.05] text-white tracking-tight">
              Watch a compliance{" "}
              <span className="italic text-zinc-300">thought</span> become a
              control.
            </h2>
            <p className="mt-6 max-w-xl text-zinc-400 leading-relaxed">
              Every prompt is parsed, decomposed, and bound to a living
              knowledge graph. As the agent works, it does not retrieve — it{" "}
              <em className="not-italic text-white">remembers</em>.
            </p>

            {/* Chat card */}
            <div
              data-testid="chat-input-simulation"
              className="mt-10 rounded-2xl border border-white/10 bg-zinc-950/80 backdrop-blur-md overflow-hidden"
            >
              <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-amber-400 node-pulse" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-400">
                    inferens · operator session
                  </span>
                </div>
                <div className="flex items-center gap-3 text-zinc-500">
                  <span className="font-mono text-[10px] tracking-widest">
                    SOC2 · GDPR · EU AI ACT
                  </span>
                </div>
              </div>

              <div className="px-5 py-7 min-h-[140px]">
                <div className="flex items-start gap-3">
                  <span className="mt-1 inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/10 font-mono text-[10px] text-zinc-400">
                    OP
                  </span>
                  <p className="text-zinc-100 text-base md:text-[17px] leading-relaxed">
                    {typed}
                    <span
                      className="inline-block w-[2px] h-5 bg-amber-400 ml-1 align-middle animate-pulse"
                      data-testid="chat-cursor"
                    />
                  </p>
                </div>

                <AnimatePresence>
                  {typed.length === prompt.user.length && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.4 }}
                      className="mt-6 flex flex-wrap gap-2"
                      data-testid="chat-tags"
                    >
                      {prompt.tags.map((t) => (
                        <span
                          key={t}
                          className="font-mono text-[10px] uppercase tracking-[0.2em] px-2.5 py-1 border border-amber-400/30 text-amber-300 rounded-full bg-amber-400/5"
                        >
                          {t}
                        </span>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Steps */}
              <div className="border-t border-white/5 px-5 py-4 bg-black/40">
                <div className="space-y-2.5">
                  {prompt.steps.map((step, i) => {
                    const isDone = i < stepIdx;
                    const isActive = i === stepIdx - 1;
                    return (
                      <div
                        key={i}
                        data-testid={`demo-step-${i}`}
                        className="flex items-center gap-3"
                      >
                        <span
                          className={`inline-flex h-1.5 w-1.5 rounded-full transition-all duration-500 ${
                            isDone
                              ? "bg-amber-400 shadow-[0_0_10px_rgba(212,175,55,0.7)]"
                              : "bg-zinc-700"
                          }`}
                        />
                        <span
                          className={`font-mono text-[11px] tracking-wide ${
                            isDone ? "text-zinc-200" : "text-zinc-600"
                          } ${isActive ? "text-amber-300" : ""}`}
                        >
                          {step}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Prompt switcher */}
              <div className="border-t border-white/5 px-5 py-3 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
                  scenario {activePromptIdx + 1} / {PROMPTS.length}
                </span>
                <div className="flex items-center gap-2">
                  {PROMPTS.map((p, i) => (
                    <button
                      key={p.id}
                      data-testid={`scenario-tab-${i}`}
                      onClick={() => setActivePromptIdx(i)}
                      className={`h-1.5 rounded-full transition-all duration-500 ${
                        i === activePromptIdx
                          ? "w-8 bg-amber-400"
                          : "w-3 bg-zinc-700 hover:bg-zinc-500"
                      }`}
                      aria-label={`Switch to scenario ${i + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: knowledge graph visual */}
          <div className="col-span-12 lg:col-span-6 lg:pl-10">
            <div className="flex items-center gap-3 mb-6">
              <Brain size={14} strokeWidth={1.5} className="text-amber-400" />
              <span className="section-label">Active knowledge graph</span>
            </div>

            <div
              data-testid="knowledge-graph-visualization"
              className="relative aspect-square rounded-2xl border border-white/10 bg-gradient-to-b from-zinc-950 to-black overflow-hidden"
            >
              {/* graph */}
              <svg
                viewBox="0 0 440 440"
                className="absolute inset-0 w-full h-full"
              >
                {/* base inactive ring lines */}
                <g opacity="0.12">
                  {NODE_LAYOUT.map((n, i) =>
                    NODE_LAYOUT.map((m, j) => {
                      if (j <= i) return null;
                      if (n.ring !== m.ring || n.ring === 0) return null;
                      return (
                        <line
                          key={`bg-${i}-${j}`}
                          x1={n.x}
                          y1={n.y}
                          x2={m.x}
                          y2={m.y}
                          stroke="rgba(255,255,255,0.18)"
                          strokeWidth="0.3"
                        />
                      );
                    }),
                  )}
                </g>

                {/* active edges */}
                <g>
                  {lines.map((l, i) => {
                    const a = NODE_LAYOUT[l.a];
                    const b = NODE_LAYOUT[l.b];
                    if (!a || !b) return null;
                    return (
                      <motion.line
                        key={`active-${i}-${activePromptIdx}`}
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 0.9 }}
                        transition={{ duration: 0.7, ease: "easeOut" }}
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke="rgba(212,175,55,0.55)"
                        strokeWidth="0.6"
                      />
                    );
                  })}
                </g>

                {/* nodes */}
                {NODE_LAYOUT.map((n, i) => {
                  const active = activeNodes.has(i);
                  const isCenter = i === 0;
                  const r = isCenter ? 6 : 2.4;
                  return (
                    <g
                      key={i}
                      data-testid={
                        active ? "node-active" : `node-${i}`
                      }
                    >
                      <circle
                        cx={n.x}
                        cy={n.y}
                        r={r + (active ? 6 : 0)}
                        fill="#fbbf24"
                        opacity={active ? 0.18 : 0}
                      />
                      <motion.circle
                        cx={n.x}
                        cy={n.y}
                        r={r}
                        fill={active ? "#fbbf24" : "#3f3f46"}
                        animate={{
                          scale: active ? [1, 1.15, 1] : 1,
                        }}
                        transition={{
                          duration: 2,
                          repeat: active ? Infinity : 0,
                          ease: "easeInOut",
                        }}
                      />
                    </g>
                  );
                })}
              </svg>

              {/* corner labels */}
              <CornerLabel
                pos="top-left"
                icon={<ScrollText size={11} strokeWidth={1.5} />}
                text="Ingest"
              />
              <CornerLabel
                pos="top-right"
                icon={<Brain size={11} strokeWidth={1.5} />}
                text="Infer"
              />
              <CornerLabel
                pos="bottom-left"
                icon={<Cpu size={11} strokeWidth={1.5} />}
                text="Orchestrate"
              />
              <CornerLabel
                pos="bottom-right"
                icon={<ShieldCheck size={11} strokeWidth={1.5} />}
                text="Attest"
              />

              {/* center pill */}
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                <div className="px-3 py-1 rounded-full border border-amber-400/40 bg-black/70 backdrop-blur">
                  <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-amber-300">
                    inferens · core
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-500">
              {activeNodes.size} / {NODE_LAYOUT.length} edges illuminated · session memory persisted
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

const CornerLabel = ({ pos, icon, text }) => {
  const map = {
    "top-left": "top-4 left-4",
    "top-right": "top-4 right-4",
    "bottom-left": "bottom-4 left-4",
    "bottom-right": "bottom-4 right-4",
  };
  return (
    <div
      className={`absolute ${map[pos]} flex items-center gap-1.5 text-zinc-400`}
    >
      {icon}
      <span className="font-mono text-[10px] uppercase tracking-[0.22em]">
        {text}
      </span>
    </div>
  );
};

export default InteractiveDemo;
