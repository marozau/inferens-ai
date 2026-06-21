import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Sprout, Network, Compass, Infinity as InfinityIcon } from "lucide-react";

const STAGES = [
  {
    n: "I",
    icon: <Sprout size={14} strokeWidth={1.5} />,
    title: "Ingest",
    sub: "The grain",
    body: "A seed of knowledge — raw PDFs, contracts, regulator notices, ticket trails. Each particle is captured with full provenance, no document left orphaned.",
    metric: "127 source connectors",
  },
  {
    n: "II",
    icon: <Network size={14} strokeWidth={1.5} />,
    title: "Infer",
    sub: "The constellation",
    body: "Particles bind. The graph forms — counterparties, controls, obligations, exceptions. Memory becomes typed. Beliefs become versioned.",
    metric: "2.1M typed edges",
  },
  {
    n: "III",
    icon: <Compass size={14} strokeWidth={1.5} />,
    title: "Orchestrate",
    sub: "The orbit",
    body: "Workflows align. Reviews, attestations, escalations flow on a deterministic spine. Operators set the music; the agent keeps the rhythm.",
    metric: "Sub-second routing",
  },
  {
    n: "IV",
    icon: <InfinityIcon size={14} strokeWidth={1.5} />,
    title: "Evolve",
    sub: "The order",
    body: "Every override teaches the system. Every audit refines the policy. What started as chaos becomes a permanent operational asset — yours.",
    metric: "+38% YoY accuracy",
  },
];

const Evolution = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 65%", "end 35%"],
  });
  const lineHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section
      id="evolution"
      data-testid="evolution-timeline"
      className="relative py-28 md:py-40 border-t border-white/5"
    >
      <div className="editorial-container">
        <div className="max-w-3xl mb-20">
          <div className="flex items-center gap-3 mb-5">
            <InfinityIcon
              size={14}
              strokeWidth={1.5}
              className="text-amber-400"
            />
            <span className="section-label">How it evolves</span>
          </div>
          <h2 className="font-display text-balance text-4xl md:text-5xl lg:text-6xl leading-[1.05] text-white tracking-tight">
            From{" "}
            <span className="italic text-zinc-300">a grain of data</span> to a{" "}
            <span className="italic text-amber-300">constellation</span> of
            controls.
          </h2>
          <p className="mt-6 text-zinc-400 leading-relaxed max-w-xl">
            Inferens does not merely automate. It learns. Each stage of the
            evolution compounds — and what was once chaos settles, irrevocably,
            into order.
          </p>
        </div>

        {/* Timeline */}
        <div ref={ref} className="relative">
          <div className="absolute left-6 md:left-10 top-0 bottom-0 w-px bg-white/10" />
          <motion.div
            style={{ height: lineHeight }}
            className="absolute left-6 md:left-10 top-0 w-px bg-gradient-to-b from-amber-400 via-amber-400 to-amber-400/0"
          />

          <ol className="space-y-20 md:space-y-28">
            {STAGES.map((s, i) => (
              <Stage key={s.title} stage={s} index={i} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

const Stage = ({ stage, index }) => {
  return (
    <motion.li
      data-testid={`timeline-step-${index + 1}`}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="relative pl-10 md:pl-24"
    >
      {/* node */}
      <div className="absolute left-0 md:left-4 top-1 flex items-center justify-center">
        <span className="relative inline-flex h-5 w-5 items-center justify-center rounded-full border border-amber-400/50 bg-[#09090b]">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          <span className="absolute inset-0 rounded-full bg-amber-400/30 blur-md" />
        </span>
      </div>

      <div className="grid grid-cols-12 gap-4 md:gap-8 items-start">
        <div className="col-span-12 md:col-span-3">
          <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-500 mb-2">
            Stage {stage.n}
          </div>
          <h3 className="font-display text-3xl md:text-4xl text-white leading-tight tracking-tight">
            {stage.title}
          </h3>
          <p className="mt-2 italic text-zinc-500 text-sm">{stage.sub}</p>
        </div>
        <div className="col-span-12 md:col-span-6">
          <p className="text-zinc-300 leading-relaxed text-base md:text-[17px] max-w-xl">
            {stage.body}
          </p>
        </div>
        <div className="col-span-12 md:col-span-3 md:pl-6 md:border-l border-white/5">
          <div className="flex items-center gap-2 text-amber-400">
            {stage.icon}
            <span className="font-mono text-[11px] uppercase tracking-[0.22em]">
              metric
            </span>
          </div>
          <div className="mt-2 font-display text-xl md:text-2xl text-white">
            {stage.metric}
          </div>
        </div>
      </div>
    </motion.li>
  );
};

export default Evolution;
