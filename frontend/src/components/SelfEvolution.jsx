import React from "react";
import { motion } from "framer-motion";
import {
  RefreshCw,
  GitBranch,
  Moon,
  Archive,
  ArrowUpRight,
} from "lucide-react";
import MagneticButton from "@/components/MagneticButton";
import AmbientField from "@/components/AmbientField";
import { VizPanel } from "@/components/SectionVisuals";

/**
 * SelfEvolution — section 01.
 * The core differentiator. Per-turn hill-climbing loop with full provenance.
 */
const CARDS = [
  {
    id: "skill-creation",
    icon: RefreshCw,
    kicker: "Compound learning",
    title: "Solve once. Reuse forever.",
    body:
      "When Inferens solves a hard problem, it autonomously extracts the approach into a versioned SKILL.md. Next time a similar task lands, the skill loads automatically.",
    proof: "129k stars of validation on the underlying loop.",
  },
  {
    id: "background-review",
    icon: GitBranch,
    kicker: "Per-turn hill-climbing",
    title: "Learns from its own mistakes.",
    body:
      "After every turn, a background fork (agent/background_review.py) patches skills with improvements and records failure trajectories across a 6-category taxonomy.",
    proof: "Every patch carries a reason, a category, and a diff.",
  },
  {
    id: "rem-dreaming",
    icon: Moon,
    kicker: "Six months out",
    title: "Improves while you sleep.",
    body:
      "Synthetic task generation (REM dreaming) → skill optimization (validation-gated edits) → evolutionary prompt adaptation (DSPy GEPA). Dreams become the bridge between memory and capability.",
    proof: "Closes the gap LangSmith, SkillOpt, and DSPy address alone.",
  },
  {
    id: "lifecycle",
    icon: Archive,
    kicker: "Capability curator",
    title: "Skills aren't deleted. They're attested.",
    body:
      "A background curator tracks usage, marks idle skills stale, archives them safely with pre-run backups. Pinned skills are protected. Auditors get the full lineage.",
    proof: "Self-evolution with regulator-grade provenance.",
  },
];

const SelfEvolution = () => {
  return (
    <section
      id="evolution"
      data-testid="self-evolution-section"
      className="relative py-32 md:py-44 border-t border-[rgba(201,168,106,0.16)] bg-[#050402] overflow-hidden"
    >
      {/* Ambient orbital loop — symbolises self-reinforcing learning */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <AmbientField mode="orbit" opacity={0.55} />
        <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_50%,transparent_30%,rgba(5,4,2,0.65)_85%)]" />
      </div>

      <div className="editorial-container relative z-10">
        <div className="grid grid-cols-12 gap-y-12 lg:gap-x-10 items-end mb-20">
          <div className="col-span-12 lg:col-span-7">
            <div className="flex items-center gap-3 mb-6">
              <span className="font-mono text-[11px] tracking-[0.34em] uppercase text-[#C9A86A]">
                01 · The Loop
              </span>
              <span className="h-px flex-1 bg-gradient-to-r from-[#C9A86A] to-transparent" />
            </div>
            <h2
              className="font-cormorant text-balance text-[44px] md:text-[68px] lg:text-[88px] leading-[1.0] tracking-[-0.01em] text-[#F1EADD]"
              style={{ fontWeight: 300 }}
            >
              Most agents reset.<br />
              <span className="italic text-[#FFB454]" style={{ fontWeight: 500 }}>
                Inferens
              </span>{" "}
              compounds.
            </h2>
          </div>
          <div className="col-span-12 lg:col-span-5 lg:pl-10 lg:border-l border-[rgba(201,168,106,0.16)]">
            <p className="text-[15px] md:text-[17px] leading-[1.65] text-[#B7AE9C] font-tight">
              The differentiator nobody else ships:{" "}
              <span className="text-[#F1EADD] font-medium">
                a built-in learning loop
              </span>{" "}
              that turns every turn into a permanent capability — with an audit
              trail an auditor can defend in writing.
            </p>
            <p className="mt-5 text-[13px] text-[#8C8270] font-mono uppercase tracking-[0.14em]">
              ↳ Every skill change is traceable: who used it, when, what
              changed, which failure category triggered the change.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[rgba(201,168,106,0.14)] border border-[rgba(201,168,106,0.14)]">
          {CARDS.map((c, i) => (
            <Card key={c.id} c={c} i={i} />
          ))}
        </div>

        <VizPanel
          mode="loop"
          caption="hill-climbing · skills compound per turn"
          className="mt-14"
        />

        <div className="mt-14 flex flex-wrap items-center gap-5">
          <MagneticButton
            href="#workflows"
            testid="evolution-cta"
            variant="primary"
          >
            See the loop in action
          </MagneticButton>
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#5A5345]">
            8-minute live demo · no signup
          </span>
        </div>
      </div>
    </section>
  );
};

const Card = ({ c, i }) => {
  const Icon = c.icon;
  return (
    <motion.div
      data-testid={`evolution-card-${c.id}`}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{
        duration: 0.9,
        delay: i * 0.08,
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={{ y: -3 }}
      className="group relative bg-[#0A0805] p-7 md:p-10 flex flex-col gap-5 min-h-[260px] transition-colors duration-500 hover:bg-[#0D0A06]"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center justify-center h-9 w-9 rounded-full border border-[rgba(201,168,106,0.3)] text-[#FFB454]">
            <Icon size={14} strokeWidth={1.5} />
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#8C8270]">
            {c.kicker}
          </span>
        </div>
        <ArrowUpRight
          size={14}
          strokeWidth={1.5}
          className="text-[#5A5345] group-hover:text-[#FFB454] group-hover:rotate-45 transition-all duration-500"
        />
      </div>
      <h3
        className="font-cormorant text-[24px] md:text-[30px] leading-[1.1] tracking-tight text-[#F1EADD]"
        style={{ fontWeight: 400 }}
      >
        {c.title}
      </h3>
      <p className="text-[14px] leading-[1.6] text-[#B7AE9C] font-tight flex-1">
        {c.body}
      </p>
      <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#C9A86A]/80 border-t border-[rgba(201,168,106,0.12)] pt-4">
        {c.proof}
      </p>
    </motion.div>
  );
};

export default SelfEvolution;
