import React from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Mail, Calendar } from "lucide-react";
import MagneticButton from "@/components/MagneticButton";
import { VizPanel } from "@/components/SectionVisuals";
import inferensMark from "@/assets/inferens-mark.svg";

/**
 * FinalCTA — the closing section.
 * One-liner pitch, two strong CTAs, and a credible footer.
 */
const FinalCTA = () => {
  return (
    <footer
      id="contact"
      data-testid="final-cta-section"
      className="relative pt-32 md:pt-44 pb-16 border-t border-[rgba(201,168,106,0.16)] bg-[#050402] overflow-hidden"
    >
      <VizPanel mode="ignite" />
      {/* Subtle ambient glow */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[600px] pointer-events-none opacity-60"
        style={{
          background:
            "radial-gradient(60% 50% at 50% 0%, rgba(255,180,84,0.10), transparent 70%)",
        }}
      />

      {/* Soft fade layer so the headline + pitch text read against the
          bright ignite scene without dampening the bottom bloom. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[88vh] md:h-[72vh] pointer-events-none z-[2]"
        style={{
          background:
            "linear-gradient(to bottom, rgba(5,4,2,0.72) 0%, rgba(5,4,2,0.5) 30%, rgba(5,4,2,0.22) 60%, transparent 90%)",
        }}
      />

      <div className="editorial-container relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-120px" }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex items-center gap-3 mb-10">
            <span className="inline-flex h-2 w-2 rounded-full bg-[#FFB454] node-pulse" />
            <span className="font-mono text-[11px] uppercase tracking-[0.34em] text-[#C9A86A]">
              The one-line pitch
            </span>
          </div>

          <h2
            data-testid="final-pitch"
            className="font-zodiak font-headline hero-headline-luxe text-balance text-[44px] sm:text-[64px] md:text-[88px] lg:text-[108px] leading-[1.02] tracking-[-0.006em] text-[#F1EADD] max-w-[24ch]"
            style={{
              fontWeight: 400,
              textShadow:
                "0 2px 40px rgba(0,0,0,0.7), 0 1px 4px rgba(0,0,0,0.5)",
            }}
          >
            The only AI agent that gets{" "}
            <span
              className="italic text-[#FFB454]"
              style={{ fontWeight: 500 }}
            >
              better at your job
            </span>{" "}
            every day —{" "}
            <span
              className="italic text-[#FFB454]"
              style={{ fontWeight: 500 }}
            >
              under
            </span>{" "}
            an auditable governance layer.
          </h2>

          <p className="mt-12 max-w-2xl text-[15px] md:text-[17px] leading-[1.65] text-[#D4CABA] font-switzer" style={{ textShadow: "0 1px 6px rgba(0,0,0,0.55)" }}>
            Bring your messiest regulated workflow. We will return it as a
            living, attested, replayable operating system. Four design
            partners onboarded per quarter.
          </p>

          <div className="mt-14 flex flex-wrap items-center gap-4">
            <MagneticButton
              href="mailto:hello@inferens.ai?subject=Design%20partner%20enquiry"
              testid="cta-book-demo"
              variant="primary"
            >
              <Calendar size={14} strokeWidth={1.75} />
              Book a 30-minute briefing
            </MagneticButton>
            <MagneticButton
              href="#evolution"
              testid="cta-explore"
              variant="secondary"
              icon={false}
            >
              <Mail size={14} strokeWidth={1.5} />
              Read the architecture
              <ArrowUpRight size={14} strokeWidth={1.5} />
            </MagneticButton>
          </div>

          {/* trust micro-row */}
          <div className="mt-14 flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#8C8270] whitespace-nowrap">
              In review with
            </span>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[#A19684]">
              <span>Two G-SIB banks</span>
              <span className="text-[#5A5345]">·</span>
              <span>One AI-Act notified body</span>
              <span className="text-[#5A5345]">·</span>
              <span>One Magic Circle law firm</span>
            </div>
          </div>
        </motion.div>

        {/* Footer base */}
        <div className="mt-28 pt-12 border-t border-[rgba(201,168,106,0.12)] grid grid-cols-12 gap-y-10 gap-x-6" style={{ textShadow: "0 1px 6px rgba(0,0,0,0.6)" }}>
          <div className="col-span-12 md:col-span-5">
            <div className="flex items-center gap-3">
              <img
                src={inferensMark}
                alt="Inferens"
                width="44"
                height="44"
                className="rounded-[9px] select-none"
                draggable="false"
                data-testid="footer-logo-mark"
              />
              <span
                className="font-zodiak text-[28px] text-[#F1EADD]"
                style={{ fontWeight: 500 }}
              >
                Inferens<span className="text-[#FFB454]">.</span>
                <span className="font-mono text-[14px] text-[#A19684] align-middle">
                  ai
                </span>
              </span>
            </div>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.28em] text-[#8C8270]">
              The self-evolving agent
            </p>
            <p className="mt-4 text-[13px] leading-[1.6] text-[#B7AE9C] max-w-sm font-switzer">
              Inferens is the agent. Inferens.ai is the system. Made quietly in
              Zürich and New York for operators who refuse chaos.
            </p>
          </div>

          <FooterCol
            title="Capability"
            links={["The Loop", "Memory", "Personalities", "Workflows"]}
          />
          <FooterCol
            title="Governance"
            links={[
              "Approval modes",
              "Soul Guardian",
              "Audit composer",
              "Trace",
            ]}
          />
          <FooterCol
            title="Company"
            links={["Manifesto", "Vault", "Security", "Careers"]}
          />
        </div>

        <div className="mt-14 pt-8 border-t border-[rgba(201,168,106,0.12)] flex flex-col md:flex-row md:items-center md:justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.22em]" style={{ textShadow: "0 1px 6px rgba(0,0,0,0.6)" }}>
          <span className="text-[#8C8270]">
            © 2025 Inferens Systems · All rights reserved
          </span>
          <span className="text-[#A19684]">
            You retain full ownership of your models, data, and IP
          </span>
        </div>
      </div>
    </footer>
  );
};

const FooterCol = ({ title, links }) => (
  <div className="col-span-6 md:col-span-2 lg:col-span-2 md:col-start-auto">
    <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#8C8270] mb-5">
      {title}
    </div>
    <ul className="space-y-3">
      {links.map((l) => (
        <li key={l}>
          <a
            href="#"
            className="editorial-link text-[#B7AE9C] hover:text-[#F1EADD] text-[13px] transition-colors duration-500 font-switzer"
          >
            {l}
          </a>
        </li>
      ))}
    </ul>
  </div>
);

export default FinalCTA;
