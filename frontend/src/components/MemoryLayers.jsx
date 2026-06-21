import React from "react";
import { motion } from "framer-motion";
import { Database, Brain, BookOpen, Search } from "lucide-react";
import AmbientField from "@/components/AmbientField";
import { VizPanel } from "@/components/SectionVisuals";

/**
 * MemoryLayers — section 02.
 * Three-tier memory architecture. Auditor-friendly queries are the hook.
 */
const TIERS = [
  {
    id: "episodic",
    n: "I",
    icon: Database,
    title: "Episodic",
    tech: "SQLite · FTS5",
    body: "Full conversation transcripts, every tool call, every tool result. Survives restarts. Searchable.",
    eg: "“What did we do about the Q3 MiCA finding?” — one tool call, not a re-research.",
  },
  {
    id: "semantic",
    n: "II",
    icon: Brain,
    title: "Semantic",
    tech: "Mem0 · Qdrant",
    body: "Durable facts about you, your environment, your conventions. Injected into every turn — never re-prompted.",
    eg: "Inferens already knows your house style for memos. You shouldn't have to say it twice.",
  },
  {
    id: "procedural",
    n: "III",
    icon: BookOpen,
    title: "Procedural",
    tech: "SKILL.md · auto-curated",
    body: "Workflows, commands, pitfalls, verification steps. Loaded on demand. Self-improved after each use.",
    eg: "The fifth quarterly close runs faster than the first. By month twelve, it runs without supervision.",
  },
];

const MemoryLayers = () => {
  return (
    <section
      id="memory"
      data-testid="memory-section"
      className="relative py-32 md:py-44 border-t border-[rgba(201,168,106,0.16)] bg-[#070502] overflow-hidden"
    >
      {/* Three drifting strata — symbolises tiered memory */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <AmbientField mode="strata" opacity={0.42} />
        <div className="absolute inset-0 bg-[radial-gradient(70%_50%_at_50%_50%,rgba(7,5,2,0.78)_0%,rgba(7,5,2,0.4)_55%,transparent_85%)]" />
      </div>

      <div className="editorial-container relative z-10">
        <div className="max-w-3xl mb-20">
          <div className="flex items-center gap-3 mb-6">
            <span className="font-mono text-[11px] tracking-[0.34em] uppercase text-[#C9A86A]">
              02 · Memory
            </span>
            <span className="h-px w-24 bg-gradient-to-r from-[#C9A86A] to-transparent" />
          </div>
          <h2
            className="font-cormorant text-balance text-[44px] md:text-[68px] lg:text-[84px] leading-[1.0] tracking-[-0.01em] text-[#F1EADD]"
            style={{ fontWeight: 300 }}
          >
            Never forgets a{" "}
            <span className="italic text-[#FFB454]" style={{ fontWeight: 500 }}>
              decision
            </span>
            . Always reproduces a{" "}
            <span className="italic text-[#FFB454]" style={{ fontWeight: 500 }}>
              control
            </span>
            .
          </h2>
          <p className="mt-7 text-[15px] md:text-[17px] leading-[1.65] text-[#B7AE9C] font-tight max-w-2xl">
            Three memory tiers, each engineered for what auditors actually ask
            for the next quarter &mdash; not for what looked impressive in last
            quarter&apos;s demo.
          </p>
        </div>

        <VizPanel
          mode="memory"
          caption="three strata · scanned, retrieved, replayed"
          className="mb-12"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TIERS.map((t, i) => (
            <Tier key={t.id} t={t} i={i} />
          ))}
        </div>

        {/* Auditor sample query */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          data-testid="auditor-query"
          className="mt-16 rounded-[2px] border border-[rgba(201,168,106,0.2)] bg-[#0A0805] p-7 md:p-10 flex flex-col md:flex-row gap-6 md:gap-10 items-start"
        >
          <div className="flex items-center gap-3 text-[#C9A86A]">
            <Search size={14} strokeWidth={1.5} />
            <span className="font-mono text-[10px] uppercase tracking-[0.26em]">
              Sample auditor query
            </span>
          </div>
          <div className="flex-1 font-mono text-[13px] md:text-[15px] leading-[1.6] text-[#F1EADD]">
            <span className="text-[#C9A86A]">SELECT</span> agent_action,
            tool_used, reason, timestamp{" "}
            <span className="text-[#C9A86A]">FROM</span> sessions{" "}
            <span className="text-[#C9A86A]">WHERE</span> file LIKE
            &apos;%production%.yaml&apos; <span className="text-[#C9A86A]">AND</span>{" "}
            timestamp &gt; now() - <span className="text-[#FFB454]">30d</span>;
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FFB454]">
            ↳ returns exact rows
          </span>
        </motion.div>
      </div>
    </section>
  );
};

const Tier = ({ t, i }) => {
  const Icon = t.icon;
  return (
    <motion.div
      data-testid={`memory-tier-${t.id}`}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{
        duration: 0.9,
        delay: i * 0.1,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="group relative rounded-[2px] border border-[rgba(201,168,106,0.16)] bg-gradient-to-b from-[#0A0805] to-[#050402] p-7 md:p-9 flex flex-col gap-4 min-h-[300px] transition-all duration-500 hover:border-[rgba(201,168,106,0.4)]"
    >
      <div className="flex items-baseline justify-between">
        <span
          className="font-cormorant italic text-[40px] text-[#C9A86A] leading-none"
          style={{ fontWeight: 500 }}
        >
          {t.n}
        </span>
        <Icon size={16} strokeWidth={1.5} className="text-[#FFB454]" />
      </div>
      <h3
        className="font-cormorant text-[28px] leading-tight text-[#F1EADD] mt-2"
        style={{ fontWeight: 500 }}
      >
        {t.title}
      </h3>
      <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#C9A86A]">
        {t.tech}
      </span>
      <p className="text-[14px] leading-[1.6] text-[#B7AE9C] font-tight">
        {t.body}
      </p>
      <p className="text-[12.5px] italic leading-[1.55] text-[#8C8270] border-t border-[rgba(201,168,106,0.12)] pt-4 mt-auto font-tight">
        {t.eg}
      </p>
    </motion.div>
  );
};

export default MemoryLayers;
