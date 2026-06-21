import React from "react";
import { motion } from "framer-motion";
import {
  MessageSquare,
  FileText,
  RefreshCw,
  Clock,
  ScrollText,
  ArrowRight,
} from "lucide-react";
import MagneticButton from "@/components/MagneticButton";
import { VizPanel } from "@/components/SectionVisuals";

/**
 * WorkflowTransform — section 04.
 * A one-shot prompt becomes a governed, schedulable, replayable workflow.
 */
const STEPS = [
  {
    n: "01",
    icon: MessageSquare,
    title: "Describe it once",
    body: "Natural language. Chat, Telegram, or terminal.",
    eg: "“Sweep production logs for errors and open a ticket per cluster.”",
  },
  {
    n: "02",
    icon: FileText,
    title: "Inferens writes the skill",
    body: "Procedure, commands, pitfalls, verification criteria — all extracted into SKILL.md.",
    eg: "Versioned. Diff-able. Reviewable.",
  },
  {
    n: "03",
    icon: RefreshCw,
    title: "Skill self-improves",
    body: "Background review fork patches the skill after each run. Failure trajectories tagged.",
    eg: "Each invocation is a chance to get sharper.",
  },
  {
    n: "04",
    icon: Clock,
    title: "Schedule it",
    body: "Cron job, Kanban task, or Prefect flow. Same skill, governed cadence.",
    eg: "From ad-hoc help to scheduled operations.",
  },
  {
    n: "05",
    icon: ScrollText,
    title: "Every run is evidence",
    body: "Spec, acceptance criteria, replayable trace. Inspectable. Boundable. Stoppable.",
    eg: "Audit-grade by default.",
  },
];

const WorkflowTransform = () => {
  return (
    <section
      id="workflows"
      data-testid="workflow-transform-section"
      className="relative py-32 md:py-44 border-t border-[rgba(201,168,106,0.16)] bg-[#070502]"
    >
      <div className="editorial-container relative z-10">
        <div className="max-w-3xl mb-16">
          <div className="flex items-center gap-3 mb-6">
            <span className="font-mono text-[11px] tracking-[0.34em] uppercase text-[#C9A86A]">
              04 · Workflows
            </span>
            <span className="h-px w-24 bg-gradient-to-r from-[#C9A86A] to-transparent" />
          </div>
          <h2
            className="font-cormorant text-balance text-[44px] md:text-[68px] lg:text-[84px] leading-[1.0] tracking-[-0.01em] text-[#F1EADD]"
            style={{ fontWeight: 300 }}
          >
            From a prompt to a{" "}
            <span className="italic text-[#FFB454]" style={{ fontWeight: 500 }}>
              governed workflow
            </span>
            . In five steps.
          </h2>
          <p className="mt-7 text-[15px] md:text-[17px] leading-[1.65] text-[#B7AE9C] font-tight max-w-2xl">
            Every chat tool dies at the prompt boundary. Inferens treats the
            prompt as a draft and the skill as the contract — then puts the
            skill on a cron.
          </p>
        </div>

        {/* horizontal pipeline */}
        <VizPanel
          mode="workflows"
          caption="prompt → spec → skill → cron → audit"
          className="mb-12"
        />

        <div className="grid grid-cols-1 md:grid-cols-5 gap-px bg-[rgba(201,168,106,0.14)] border border-[rgba(201,168,106,0.14)] rounded-[2px] overflow-hidden">
          {STEPS.map((s, i) => (
            <Step key={s.n} s={s} i={i} last={i === STEPS.length - 1} />
          ))}
        </div>

        {/* BMAD + Loop Library callout */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Aside
            label="Methodology · BMAD"
            title="Spec-first, by design."
            body="PRD → architecture → epics → stories → implementation → review. Each gate has explicit acceptance criteria. The agent follows the methodology, not its mood."
            testid="aside-bmad"
          />
          <Aside
            label="Library · 45 loops"
            title="Templates, not improv."
            body="Production error sweep. 100% test coverage. Quality streak. Architecture satisfaction. Each loop ships with verification and a stopping condition."
            testid="aside-loops"
          />
        </div>

        <div className="mt-14 flex flex-wrap items-center gap-5">
          <MagneticButton
            href="#compliance"
            testid="workflow-cta"
            variant="primary"
          >
            See a workflow audit
          </MagneticButton>
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#5A5345]">
            ↳ Real run from a live customer (redacted)
          </span>
        </div>
      </div>
    </section>
  );
};

const Step = ({ s, i, last }) => {
  const Icon = s.icon;
  return (
    <motion.div
      data-testid={`workflow-step-${s.n}`}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.85,
        delay: i * 0.08,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="group relative bg-[#0A0805] p-6 md:p-7 flex flex-col gap-4 min-h-[280px] transition-colors duration-500 hover:bg-[#0D0A06]"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#C9A86A]">
          {s.n}
        </span>
        {!last && (
          <ArrowRight
            size={13}
            strokeWidth={1.5}
            className="text-[#5A5345] hidden md:block group-hover:text-[#FFB454] transition-colors duration-500"
          />
        )}
      </div>
      <span className="inline-flex items-center justify-center h-8 w-8 rounded-full border border-[rgba(201,168,106,0.28)] text-[#FFB454]">
        <Icon size={13} strokeWidth={1.5} />
      </span>
      <h3
        className="font-cormorant text-[22px] leading-tight text-[#F1EADD] mt-1"
        style={{ fontWeight: 500 }}
      >
        {s.title}
      </h3>
      <p className="text-[13px] leading-[1.6] text-[#B7AE9C] font-tight flex-1">
        {s.body}
      </p>
      <p className="text-[11px] italic font-tight text-[#8C8270] border-t border-[rgba(201,168,106,0.1)] pt-3">
        {s.eg}
      </p>
    </motion.div>
  );
};

const Aside = ({ label, title, body, testid }) => (
  <motion.div
    data-testid={testid}
    initial={{ opacity: 0, y: 16 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-60px" }}
    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    className="rounded-[2px] border border-[rgba(201,168,106,0.16)] bg-[#0A0805] p-7 md:p-8"
  >
    <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#C9A86A]">
      {label}
    </span>
    <h4
      className="font-cormorant text-[26px] md:text-[32px] leading-tight tracking-tight text-[#F1EADD] mt-3"
      style={{ fontWeight: 400 }}
    >
      {title}
    </h4>
    <p className="mt-3 text-[14px] leading-[1.6] text-[#B7AE9C] font-tight">
      {body}
    </p>
  </motion.div>
);

export default WorkflowTransform;
