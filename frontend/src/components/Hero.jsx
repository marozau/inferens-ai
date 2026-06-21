import React from "react";
import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import ChaosToOrderGraph from "@/components/ChaosToOrderGraph";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.9,
      delay: 0.1 + i * 0.12,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

const Hero = () => {
  return (
    <section
      data-testid="hero-section"
      className="relative pt-32 pb-24 md:pt-40 md:pb-32 overflow-hidden"
    >
      {/* Background graph (chaos -> order) */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        data-testid="hero-graph-bg"
      >
        <div className="absolute inset-0 opacity-[0.55]">
          <ChaosToOrderGraph width={900} height={900} nodeCount={60} />
        </div>
        {/* Radial vignette mask */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(9,9,11,0.65)_55%,#09090b_85%)]" />
        {/* Bottom hard fade into next section */}
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#09090b]" />
      </div>

      <div className="editorial-container relative z-10">
        {/* Eyebrow */}
        <motion.div
          custom={0}
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="flex items-center gap-4 mb-12"
        >
          <span className="inline-flex h-2 w-2 rounded-full bg-amber-400 node-pulse" />
          <span
            className="section-label"
            data-testid="hero-eyebrow"
          >
            v0.4 · Agentic OS for regulated operations
          </span>
        </motion.div>

        <div className="grid grid-cols-12 gap-y-12">
          {/* Headline column */}
          <div className="col-span-12 lg:col-span-8">
            <motion.h1
              data-testid="hero-heading"
              custom={1}
              variants={fadeUp}
              initial="hidden"
              animate="show"
              className="font-display text-balance text-[44px] leading-[1.02] tracking-tight sm:text-[64px] md:text-[84px] lg:text-[112px] text-white"
            >
              Tame{" "}
              <span className="italic font-normal text-zinc-300">
                the chaos
              </span>{" "}
              of <br className="hidden md:block" />
              regulatory{" "}
              <span className="relative">
                operations
                <svg
                  aria-hidden
                  viewBox="0 0 300 14"
                  className="absolute -bottom-3 left-0 w-full h-3 text-amber-400/70"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M2 10 C 80 2, 160 14, 298 6"
                    stroke="currentColor"
                    strokeWidth="1"
                    fill="none"
                  />
                </svg>
              </span>
              .
            </motion.h1>

            <motion.p
              custom={2}
              variants={fadeUp}
              initial="hidden"
              animate="show"
              className="mt-10 max-w-2xl text-zinc-400 text-base md:text-lg leading-relaxed"
              data-testid="hero-subheading"
            >
              Inferens is an agentic platform that <em className="text-white not-italic">learns your compliance workflows</em>, infers
              context across thousands of documents, and orchestrates operations
              into structured, auditable order — for finance, legal, and
              AI-regulated industries.
            </motion.p>

            <motion.div
              custom={3}
              variants={fadeUp}
              initial="hidden"
              animate="show"
              className="mt-12 flex flex-col sm:flex-row items-start sm:items-center gap-5"
            >
              <a
                href="#interaction"
                data-testid="hero-cta-primary"
                className="group relative inline-flex items-center gap-3 px-6 py-4 rounded-full bg-amber-400 text-zinc-950 hover:bg-amber-300 transition-all duration-500"
              >
                <span className="font-mono text-[12px] uppercase tracking-[0.2em]">
                  Simulate the agent
                </span>
                <ArrowUpRight
                  size={16}
                  strokeWidth={1.75}
                  className="group-hover:rotate-45 transition-transform duration-500"
                />
              </a>

              <a
                href="#evolution"
                data-testid="hero-cta-secondary"
                className="group inline-flex items-center gap-3 px-6 py-4 rounded-full border border-white/15 hover:border-white/40 transition-all duration-500"
              >
                <span className="font-mono text-[12px] uppercase tracking-[0.2em] text-white">
                  How it learns
                </span>
                <ArrowDown
                  size={16}
                  strokeWidth={1.5}
                  className="text-zinc-400 group-hover:translate-y-0.5 transition-transform duration-500"
                />
              </a>
            </motion.div>
          </div>

          {/* Metrics column */}
          <motion.aside
            custom={4}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="col-span-12 lg:col-span-4 lg:pl-12 lg:border-l border-white/5"
          >
            <div className="flex flex-col gap-10 lg:pt-4">
              <Metric
                label="Documents ingested / day"
                value="14,802"
                trend="+318% vs last quarter"
                testid="metric-ingest"
              />
              <Metric
                label="Knowledge edges formed"
                value="2.1M"
                trend="across 47 frameworks"
                testid="metric-edges"
              />
              <Metric
                label="Mean time to control"
                value="3m 12s"
                trend="from 9 hours, manual"
                testid="metric-mttc"
              />
            </div>
          </motion.aside>
        </div>

        {/* Caption strip */}
        <motion.div
          custom={5}
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="mt-24 flex items-center gap-6 text-zinc-500"
        >
          <span className="section-label">In trust by operators at</span>
          <div className="flex-1 divider-line" />
          <div className="hidden md:flex items-center gap-8 font-mono text-[12px] uppercase tracking-[0.22em] text-zinc-400">
            <span>Northbridge Capital</span>
            <span className="text-zinc-700">·</span>
            <span>Helix Legal</span>
            <span className="text-zinc-700">·</span>
            <span>Aurelian Bank</span>
            <span className="text-zinc-700">·</span>
            <span>Praxis Health</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const Metric = ({ label, value, trend, testid }) => (
  <div data-testid={testid} className="flex flex-col gap-2">
    <span className="section-label">{label}</span>
    <span className="font-display text-5xl md:text-6xl text-white leading-none tracking-tight">
      {value}
    </span>
    <span className="font-mono text-[12px] text-amber-400/80 tracking-wide">
      {trend}
    </span>
  </div>
);

export default Hero;
