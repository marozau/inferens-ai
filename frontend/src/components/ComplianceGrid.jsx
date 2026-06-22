import React from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Fingerprint,
  Eye,
  History,
  EyeOff,
  KeyRound,
  ScrollText,
  Cpu,
} from "lucide-react";
import { VizPanel } from "@/components/SectionVisuals";

/**
 * ComplianceGrid — section 05.
 * Eight pillars of compliance-first architecture. Bento grid.
 */
const CELLS = [
  {
    id: "approvals",
    icon: ShieldCheck,
    name: "Approval modes",
    body: "manual · smart · off. Configurable per profile. Every command in a regulated profile is human-gated by default.",
    bigFeatured: true,
  },
  {
    id: "soul-guardian",
    icon: Fingerprint,
    name: "Soul Guardian",
    body: "Baselines and attests the agent's identity (SOUL.md). Detects drift. Auto-restores approved state.",
  },
  {
    id: "acp",
    icon: Eye,
    name: "ACP edit approval",
    body: "Inside your editor of choice, every file edit requires diff-preview approval before execution.",
  },
  {
    id: "checkpointing",
    icon: History,
    name: "Checkpointing",
    body: "Filesystem snapshots before any change. /rollback restores state. Every action is reversible.",
  },
  {
    id: "redaction",
    icon: EyeOff,
    name: "Secret redaction",
    body: "Tool output is auto-masked for API keys, tokens, and PII before entering context or logs.",
  },
  {
    id: "credentials",
    icon: KeyRound,
    name: "Credential pools",
    body: "API keys rotate automatically. Per-profile credential exhaustion tracked and alerted.",
  },
  {
    id: "provenance",
    icon: ScrollText,
    name: "Session provenance",
    body: "Compression lineage. Parent session IDs. Continuation chains. Full audit trail of context evolution.",
  },
  {
    id: "routing",
    icon: Cpu,
    name: "Tiered model routing",
    body: "Sensitive work uses frontier models; routine work uses cheaper ones. Cost and risk, independently tuned.",
  },
];

const ComplianceGrid = () => {
  return (
    <section
      id="compliance"
      data-testid="compliance-section"
      className="relative py-32 md:py-44 border-t border-[rgba(201,168,106,0.16)] bg-[#050402] overflow-hidden"
    >
      <VizPanel mode="compliance" />
      <div className="editorial-container relative z-10">
        <div className="grid grid-cols-12 gap-y-12 lg:gap-x-10 mb-16">
          <div className="col-span-12 lg:col-span-7">
            <div className="flex items-center gap-3 mb-6">
              <span className="font-mono text-[11px] tracking-[0.34em] uppercase text-[#C9A86A]">
                05 · Compliance
              </span>
              <span className="h-px flex-1 bg-gradient-to-r from-[#C9A86A] to-transparent" />
            </div>
            <h2
              className="font-zodiak font-headline hero-headline-luxe text-balance text-[44px] md:text-[68px] lg:text-[84px] leading-[1.0] tracking-[-0.005em] text-[#F1EADD]"
              style={{ fontWeight: 400 }}
            >
              Built for{" "}
              <span className="italic text-[#FFB454]" style={{ fontWeight: 500 }}>
                regulators
              </span>
              . Not retrofitted for them.
            </h2>
          </div>
          <div className="col-span-12 lg:col-span-5 lg:pl-10 lg:border-l border-[rgba(201,168,106,0.16)] self-end">
            <p className="text-[15px] md:text-[17px] leading-[1.65] text-[#B7AE9C] font-switzer">
              Eight architectural primitives. None of them are bolted on. All
              of them are configurable per profile. Together they remove the
              loudest objection your second-line risk function will raise.
            </p>
          </div>
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-12 gap-4 md:gap-5">
          {CELLS.map((c, i) => (
            <Cell key={c.id} c={c} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
};

const Cell = ({ c, i }) => {
  const Icon = c.icon;
  const span = c.bigFeatured
    ? "col-span-12 md:col-span-6 lg:col-span-6 row-span-2 min-h-[300px]"
    : "col-span-12 md:col-span-6 lg:col-span-3 min-h-[200px]";
  return (
    <motion.div
      data-testid={`compliance-cell-${c.id}`}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.85,
        delay: i * 0.05,
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={{ y: -3 }}
      className={`group relative ${span} rounded-2xl bg-[#0A0805]/80 backdrop-blur-md hover:bg-[#0D0A06]/85 transition-all duration-500 p-6 md:p-8 flex flex-col gap-4`}
    >
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center justify-center h-9 w-9 rounded-full border border-[rgba(201,168,106,0.28)] text-[#FFB454]">
          <Icon size={14} strokeWidth={1.5} />
        </span>
        {c.bigFeatured && (
          <span className="font-mono eyebrow-luxe text-[10px] uppercase tracking-[0.26em] text-[#FFB454]">
            ↳ Default for regulated profiles
          </span>
        )}
      </div>
      <h3
        className={`font-zodiak title-luxe ${
          c.bigFeatured
            ? "text-[28px] md:text-[36px]"
            : "text-[22px] md:text-[24px]"
        } leading-tight tracking-tight text-[#F1EADD] mt-1`}
        style={{ fontWeight: 500 }}
      >
        {c.name}
      </h3>
      <p className="text-[14px] leading-[1.6] text-[#B7AE9C] font-switzer flex-1">
        {c.body}
      </p>
    </motion.div>
  );
};

export default ComplianceGrid;
