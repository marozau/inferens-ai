import React, { useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Code, Microscope, ChevronRight } from "lucide-react";
import { VizPanel } from "@/components/SectionVisuals";

/**
 * Profiles — section 03.
 * One codebase, different agents per role. SOUL.md identity attestation.
 */
const PROFILES = [
  {
    id: "compliance",
    name: "Compliance Officer",
    icon: ShieldCheck,
    soul: "Falsification-first reasoning. Cite or refuse.",
    config: [
      ["Model", "Frontier · max effort"],
      ["Approvals", "manual · every command gated"],
      ["Toolset", "Restricted · read + report only"],
      ["Memory", "GDPR-scoped · 7-year retention"],
      ["Guardian", "SOUL.md baselined & attested"],
    ],
    tagline: "Deterministic. Auditable. Defendable.",
  },
  {
    id: "developer",
    name: "Developer",
    icon: Code,
    soul: "Ship working software. Tests are the contract.",
    config: [
      ["Model", "Frontier · balanced"],
      ["Approvals", "smart · LLM judges low-risk"],
      ["Toolset", "Full · file system + shell + IDE"],
      ["Memory", "Per-repo · branched"],
      ["Guardian", "Drift detection on identity"],
    ],
    tagline: "Fast. Reversible. Still logged.",
  },
  {
    id: "researcher",
    name: "Researcher",
    icon: Microscope,
    soul: "Read deeply. Synthesize. Refuse to oversimplify.",
    config: [
      ["Model", "1M-token context · max reasoning"],
      ["Approvals", "off · autonomous"],
      ["Toolset", "Web + vault + paper digest"],
      ["Memory", "Episodic + Mem0 + Obsidian vault"],
      ["Guardian", "Citation provenance enforced"],
    ],
    tagline: "Deep. Patient. Sourced.",
  },
];

const Profiles = () => {
  const [active, setActive] = useState("compliance");
  const profile = PROFILES.find((p) => p.id === active);

  return (
    <section
      id="profiles"
      data-testid="profiles-section"
      className="relative py-32 md:py-44 border-t border-[rgba(201,168,106,0.16)] bg-[#050402]"
    >
      <div className="editorial-container relative z-10">
        <div className="grid grid-cols-12 gap-y-12 lg:gap-x-10 mb-16">
          <div className="col-span-12 lg:col-span-7">
            <div className="flex items-center gap-3 mb-6">
              <span className="font-mono text-[11px] tracking-[0.34em] uppercase text-[#C9A86A]">
                03 · Personalities
              </span>
              <span className="h-px flex-1 bg-gradient-to-r from-[#C9A86A] to-transparent" />
            </div>
            <h2
              className="font-cormorant text-balance text-[44px] md:text-[68px] lg:text-[80px] leading-[1.0] tracking-[-0.01em] text-[#F1EADD]"
              style={{ fontWeight: 300 }}
            >
              One codebase.<br />
              <span className="italic text-[#FFB454]" style={{ fontWeight: 500 }}>
                A different agent
              </span>{" "}
              for every role.
            </h2>
          </div>
          <div className="col-span-12 lg:col-span-5 lg:pl-10 lg:border-l border-[rgba(201,168,106,0.16)] self-end">
            <p className="text-[15px] md:text-[17px] leading-[1.65] text-[#B7AE9C] font-tight">
              Each profile is an isolated agent — its own model, toolset,
              approvals mode, skill library, and memory. The compliance officer
              and the developer never share a session.
            </p>
            <p className="mt-4 text-[12px] text-[#8C8270] font-mono uppercase tracking-[0.14em]">
              ↳ Identity attested by Soul Guardian · unauthorized changes auto-reverted
            </p>
          </div>
        </div>

        {/* Profile tabs + card */}
        <VizPanel
          mode="profiles"
          caption="three souls · isolated identities · attested"
          className="mb-12"
        />

        <div className="grid grid-cols-12 gap-px bg-[rgba(201,168,106,0.14)] border border-[rgba(201,168,106,0.14)] rounded-[2px] overflow-hidden">
          {/* tabs column */}
          <div className="col-span-12 md:col-span-4 bg-[#0A0805] divide-y divide-[rgba(201,168,106,0.1)]">
            {PROFILES.map((p) => {
              const Icon = p.icon;
              const isActive = active === p.id;
              return (
                <button
                  key={p.id}
                  data-testid={`profile-tab-${p.id}`}
                  data-magnetic="true"
                  onClick={() => setActive(p.id)}
                  className={`w-full text-left p-6 md:p-7 flex items-center gap-4 transition-all duration-500 ${
                    isActive
                      ? "bg-[#0F0B07] border-l-2 border-l-[#FFB454]"
                      : "border-l-2 border-l-transparent hover:bg-[#0C0905]"
                  }`}
                >
                  <span
                    className={`inline-flex items-center justify-center h-10 w-10 rounded-full border transition-colors duration-500 ${
                      isActive
                        ? "border-[#FFB454]/60 text-[#FFB454]"
                        : "border-[rgba(201,168,106,0.2)] text-[#8C8270]"
                    }`}
                  >
                    <Icon size={15} strokeWidth={1.5} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div
                      className={`font-cormorant text-[20px] tracking-tight leading-tight ${
                        isActive ? "text-[#F1EADD]" : "text-[#B7AE9C]"
                      }`}
                      style={{ fontWeight: 500 }}
                    >
                      {p.name}
                    </div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#8C8270] mt-1 truncate">
                      profile · {p.id}
                    </div>
                  </div>
                  <ChevronRight
                    size={14}
                    strokeWidth={1.5}
                    className={`transition-all duration-500 ${
                      isActive
                        ? "text-[#FFB454] translate-x-1"
                        : "text-[#5A5345]"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* profile detail */}
          <motion.div
            key={profile.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="col-span-12 md:col-span-8 bg-[#070502] p-7 md:p-10 flex flex-col"
            data-testid={`profile-detail-${profile.id}`}
          >
            <div className="flex items-center gap-3 mb-6">
              <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#FFB454]">
                SOUL.md
              </span>
              <span className="h-px w-12 bg-[rgba(201,168,106,0.3)]" />
            </div>
            <p
              className="font-cormorant italic text-[24px] md:text-[32px] leading-[1.25] text-[#F1EADD] mb-8"
              style={{ fontWeight: 400 }}
            >
              “{profile.soul}”
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1 mb-8">
              {profile.config.map(([k, v]) => (
                <div
                  key={k}
                  className="flex justify-between items-baseline py-2.5 border-b border-[rgba(201,168,106,0.08)] gap-4"
                >
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8C8270]">
                    {k}
                  </span>
                  <span className="font-mono text-[12px] text-[#F1EADD] text-right tabular-nums">
                    {v}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-auto pt-4 border-t border-[rgba(201,168,106,0.16)] flex items-center justify-between gap-3 flex-wrap">
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C9A86A]">
                ↳ {profile.tagline}
              </span>
              <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#5A5345]">
                Isolated config · skills · memory · sessions
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Profiles;
