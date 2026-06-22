import React from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { VizPanel } from "@/components/SectionVisuals";

/**
 * SixMonthVision — section 06.
 * The trajectory. Two columns: where Inferens is now vs six months out.
 */
const ROWS = [
  {
    topic: "Skills",
    now: "Self-improve reactively (review fork)",
    next: "Self-improve proactively (overnight synthesis → validated skill edits → evolutionary prompt tuning)",
  },
  {
    topic: "Memory",
    now: "Persists across sessions",
    next: "Synthesizes overnight into vault knowledge",
  },
  {
    topic: "Personalities",
    now: "Static SOUL.md files",
    next: "Evolve from interaction patterns · calibrated confidence",
  },
  {
    topic: "Workflows",
    now: "Skills + cron",
    next: "Spec-driven, durably executed, regression-tested",
  },
  {
    topic: "Compliance",
    now: "Config-driven (approvals, redaction)",
    next: "Evidence-backed (audit composer, evidence packages, trace)",
  },
  {
    topic: "Orchestration",
    now: "Single agent per profile",
    next: "Swarm · ten specialised workers coordinated on a shared board",
  },
];

const SixMonthVision = () => {
  return (
    <section
      id="vision"
      data-testid="vision-section"
      className="relative py-32 md:py-44 border-t border-[rgba(201,168,106,0.16)] bg-[#070502] overflow-hidden"
    >
      <VizPanel mode="roadmap" />
      <div className="editorial-container relative z-10">
        <div className="max-w-3xl mb-16">
          <div className="flex items-center gap-3 mb-6">
            <span className="font-mono text-[11px] tracking-[0.34em] uppercase text-[#C9A86A]">
              06 · Trajectory
            </span>
            <span className="h-px w-24 bg-gradient-to-r from-[#C9A86A] to-transparent" />
          </div>
          <h2
            className="font-zodiak font-headline hero-headline-luxe text-balance text-[44px] md:text-[68px] lg:text-[84px] leading-[1.0] tracking-[-0.005em] text-[#F1EADD]"
            style={{ fontWeight: 400 }}
          >
            Today, a product.<br />
            <span className="italic text-[#FFB454]" style={{ fontWeight: 500 }}>
              In six months
            </span>
            , a system.
          </h2>
          <p className="mt-7 text-[15px] md:text-[17px] leading-[1.65] text-[#B7AE9C] font-switzer max-w-2xl">
            We don&apos;t promise a roadmap — we ship one. Here&apos;s the work already
            in flight, what it looks like today, and what it will look like by
            the time you renew.
          </p>
        </div>

        {/* Two-column comparison table */}
        <div className="rounded-2xl bg-[#0A0805]/80 backdrop-blur-md overflow-hidden">
          {/* header */}
          <div className="grid grid-cols-12 px-6 md:px-8 py-4 border-b border-[rgba(201,168,106,0.16)] bg-[#050402]/72">
            <div className="col-span-3">
              <span className="font-mono eyebrow-luxe text-[10px] uppercase tracking-[0.26em] text-[#8C8270]">
                Capability
              </span>
            </div>
            <div className="col-span-9 md:col-span-4 md:col-start-5">
              <span className="font-mono eyebrow-luxe text-[10px] uppercase tracking-[0.26em] text-[#C9A86A]">
                Today
              </span>
            </div>
            <div className="hidden md:block md:col-span-4 md:col-start-9">
              <span className="font-mono eyebrow-luxe text-[10px] uppercase tracking-[0.26em] text-[#FFB454]">
                Q+2
              </span>
            </div>
          </div>

          {ROWS.map((r, i) => (
            <Row key={r.topic} r={r} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
};

const Row = ({ r, i }) => {
  return (
    <motion.div
      data-testid={`vision-row-${i}`}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
      className="grid grid-cols-12 px-6 md:px-8 py-6 md:py-7 border-b border-[rgba(201,168,106,0.08)] last:border-b-0 hover:bg-[#0D0A06]/40 transition-colors duration-500 items-start gap-y-3"
    >
      <div className="col-span-12 md:col-span-3">
        <h3
          className="font-zodiak title-luxe text-[22px] md:text-[26px] tracking-tight text-[#F1EADD] leading-tight"
          style={{ fontWeight: 500 }}
        >
          {r.topic}
        </h3>
      </div>
      <div className="col-span-12 md:col-span-4 md:col-start-5">
        <span className="font-mono eyebrow-luxe text-[10px] uppercase tracking-[0.18em] text-[#8C8270] md:hidden">
          Today
        </span>
        <p className="text-[14px] leading-[1.55] text-[#B7AE9C] font-switzer">
          {r.now}
        </p>
      </div>
      <div className="col-span-12 md:col-span-4 md:col-start-9 flex items-start gap-3">
        <ArrowRight
          size={13}
          strokeWidth={1.5}
          className="text-[#FFB454] mt-1 hidden md:block flex-shrink-0"
        />
        <div>
          <span className="font-mono eyebrow-luxe text-[10px] uppercase tracking-[0.18em] text-[#C9A86A] md:hidden">
            Q+2
          </span>
          <p className="text-[14px] leading-[1.55] text-[#F1EADD] font-switzer">
            {r.next}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default SixMonthVision;
