import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Database,
  GitBranch,
  Workflow,
  Layers,
  ShieldCheck,
  FileSearch,
  ArrowRight,
} from "lucide-react";

const WorkflowBuilder = () => {
  return (
    <section
      id="architecture"
      data-testid="workflow-builder-section"
      className="relative py-28 md:py-36 border-t border-white/5"
    >
      <div className="editorial-container">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between mb-16 gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-5">
              <Workflow size={14} strokeWidth={1.5} className="text-amber-400" />
              <span className="section-label">Architecture · the control room</span>
            </div>
            <h2 className="font-display text-4xl md:text-5xl lg:text-6xl leading-[1.05] text-white tracking-tight">
              An operating system, not{" "}
              <span className="italic text-zinc-300">another copilot</span>.
            </h2>
          </div>
          <p className="text-zinc-400 max-w-md leading-relaxed">
            Inferens composes four primitives — Ingest, Infer, Orchestrate, and
            Attest — into living workflows that learn from every operator
            decision and harden over time.
          </p>
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-12 gap-4 md:gap-5">
          {/* Big card: Orchestrate */}
          <BigCard />

          {/* Ingest */}
          <BentoCard
            testid="bento-card-ingest"
            colSpan="col-span-12 md:col-span-6 lg:col-span-4"
            icon={<Database size={16} strokeWidth={1.5} />}
            kicker="01 · Ingest"
            title="14,802 documents / day"
            body="PDFs, ticket logs, e-discovery dumps, regulator notices, and emails — parsed into a typed graph with provenance."
            metric={[
              { k: "Sources", v: "127" },
              { k: "Avg latency", v: "1.4s" },
            ]}
          />

          {/* Infer */}
          <BentoCard
            testid="bento-card-infer"
            colSpan="col-span-12 md:col-span-6 lg:col-span-4"
            icon={<GitBranch size={16} strokeWidth={1.5} />}
            kicker="02 · Infer"
            title="Contextual memory"
            body="Beliefs are versioned. The agent remembers your last twenty rulings on counterparties, controls, and edge cases."
            metric={[
              { k: "Edges", v: "2.1M" },
              { k: "Recall", v: "98.4%" },
            ]}
          />

          {/* Attest */}
          <BentoCard
            testid="bento-card-attest"
            colSpan="col-span-12 lg:col-span-4"
            icon={<ShieldCheck size={16} strokeWidth={1.5} />}
            kicker="04 · Attest"
            title="Audit-grade by default"
            body="Every action is signed, lineage-traced, and exportable in a regulator-ready dossier. No black boxes."
            metric={[
              { k: "Frameworks", v: "47" },
              { k: "Audit pass", v: "100%" },
            ]}
          />
        </div>
      </div>
    </section>
  );
};

const BigCard = () => {
  const [hovered, setHovered] = useState(null);
  const blocks = [
    { id: "ingest", icon: <Database size={14} />, label: "Ingest", row: 1, col: 1 },
    { id: "parse", icon: <FileSearch size={14} />, label: "Parse & Index", row: 1, col: 2 },
    { id: "infer", icon: <GitBranch size={14} />, label: "Infer Context", row: 1, col: 3 },
    { id: "route", icon: <Workflow size={14} />, label: "Route", row: 1, col: 4 },
    { id: "compose", icon: <Layers size={14} />, label: "Compose Control", row: 1, col: 5 },
    { id: "attest", icon: <ShieldCheck size={14} />, label: "Attest", row: 1, col: 6 },
  ];

  return (
    <div
      data-testid="bento-card-orchestrate"
      className="col-span-12 lg:col-span-8 row-span-2 relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-zinc-950 via-zinc-950 to-black p-6 md:p-10 min-h-[520px] flex flex-col justify-between"
    >
      <div>
        <div className="flex items-center gap-3 mb-5">
          <Workflow size={16} strokeWidth={1.5} className="text-amber-400" />
          <span className="section-label">03 · Orchestrate</span>
        </div>
        <h3 className="font-display text-3xl md:text-4xl lg:text-5xl text-white tracking-tight leading-tight max-w-xl">
          A composable canvas for{" "}
          <span className="italic text-zinc-300">operational evolution</span>.
        </h3>
        <p className="mt-5 text-zinc-400 max-w-lg leading-relaxed">
          Drag policies, controls, and review steps into a flow. The agent
          learns from every override and proposes the next refinement.
        </p>
      </div>

      {/* Flow diagram */}
      <div className="mt-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 relative">
          {blocks.map((b, i) => (
            <motion.div
              key={b.id}
              onHoverStart={() => setHovered(b.id)}
              onHoverEnd={() => setHovered(null)}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{
                delay: i * 0.08,
                duration: 0.6,
                ease: [0.22, 1, 0.36, 1],
              }}
              data-testid={`flow-block-${b.id}`}
              className={`relative group rounded-xl border ${
                hovered === b.id
                  ? "border-amber-400/60 bg-amber-400/[0.04]"
                  : "border-white/10 bg-zinc-900/40"
              } p-4 transition-all duration-500`}
            >
              <div className="flex items-center gap-2 text-zinc-300">
                <span className="text-amber-400">{b.icon}</span>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                  step {i + 1}
                </span>
              </div>
              <div className="mt-3 font-display text-lg md:text-xl text-white leading-tight">
                {b.label}
              </div>
              {i < blocks.length - 1 && (
                <ArrowRight
                  size={14}
                  strokeWidth={1.5}
                  className="hidden lg:block absolute -right-4 top-1/2 -translate-y-1/2 text-zinc-700"
                />
              )}
            </motion.div>
          ))}
        </div>

        {/* Audit trace line */}
        <div className="mt-8 flex items-center gap-4 border-t border-white/5 pt-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">
            audit trace
          </span>
          <div className="flex-1 overflow-hidden">
            <div className="flex items-center gap-4 font-mono text-[10px] text-zinc-500 whitespace-nowrap">
              <span>0x4a92 · sig OK</span>
              <span className="text-zinc-700">·</span>
              <span>policy v12.3</span>
              <span className="text-zinc-700">·</span>
              <span>operator: m.lambert</span>
              <span className="text-zinc-700">·</span>
              <span>SOC2-CC7.1</span>
              <span className="text-zinc-700">·</span>
              <span className="text-amber-400">closed in 3m 12s</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const BentoCard = ({
  testid,
  colSpan,
  icon,
  kicker,
  title,
  body,
  metric,
}) => {
  return (
    <motion.div
      data-testid={testid}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      className={`${colSpan} group relative overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 hover:border-white/20 transition-all duration-500 p-6 md:p-7 flex flex-col min-h-[240px]`}
    >
      <div className="flex items-center gap-3 mb-5">
        <span className="text-amber-400">{icon}</span>
        <span className="section-label">{kicker}</span>
      </div>
      <h3 className="font-display text-2xl md:text-[28px] text-white tracking-tight leading-tight">
        {title}
      </h3>
      <p className="mt-3 text-sm text-zinc-400 leading-relaxed flex-1">
        {body}
      </p>
      <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/5 pt-4">
        {metric.map((m) => (
          <div key={m.k}>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
              {m.k}
            </div>
            <div className="font-display text-xl text-white mt-1">{m.v}</div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default WorkflowBuilder;
