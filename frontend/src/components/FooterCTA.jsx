import React from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Mail } from "lucide-react";

const FooterCTA = () => {
  return (
    <footer
      id="contact"
      data-testid="footer"
      className="relative pt-32 md:pt-44 pb-16 overflow-hidden"
    >
      <div className="editorial-container">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-5xl"
        >
          <div className="flex items-center gap-3 mb-8">
            <span className="inline-flex h-2 w-2 rounded-full bg-amber-400 node-pulse" />
            <span className="section-label">Ready when you are</span>
          </div>
          <h2
            data-testid="footer-massive-heading"
            className="font-display text-balance text-[44px] leading-[0.98] sm:text-[72px] md:text-[112px] lg:text-[148px] tracking-tighter text-white"
          >
            Establish{" "}
            <span className="italic text-zinc-400">order</span>.
          </h2>

          <p className="mt-10 max-w-xl text-zinc-400 text-lg leading-relaxed">
            We onboard four design partners each quarter. Bring your messiest
            regulatory process — we will return it as a living, auditable
            system.
          </p>

          <div className="mt-12 flex flex-col sm:flex-row gap-5">
            <a
              href="mailto:hello@inferens.ai"
              data-testid="footer-cta-button"
              className="group inline-flex items-center gap-3 px-7 py-4 rounded-full bg-amber-400 text-zinc-950 hover:bg-amber-300 transition-all duration-500"
            >
              <Mail size={16} strokeWidth={1.75} />
              <span className="font-mono text-[12px] uppercase tracking-[0.22em]">
                Speak with an architect
              </span>
              <ArrowUpRight
                size={16}
                strokeWidth={1.75}
                className="group-hover:rotate-45 transition-transform duration-500"
              />
            </a>
            <a
              href="#interaction"
              data-testid="footer-cta-secondary"
              className="group inline-flex items-center gap-3 px-7 py-4 rounded-full border border-white/15 hover:border-white/40 transition-all duration-500"
            >
              <span className="font-mono text-[12px] uppercase tracking-[0.22em] text-white">
                Replay the simulation
              </span>
            </a>
          </div>
        </motion.div>

        {/* Footer base */}
        <div className="mt-32 pt-10 border-t border-white/5 grid grid-cols-12 gap-y-8 gap-x-6 text-sm">
          <div className="col-span-12 md:col-span-4">
            <span className="font-display text-2xl text-white">
              Inferens<span className="text-amber-400">.</span>
              <span className="font-mono text-sm text-zinc-500 align-middle">
                ai
              </span>
            </span>
            <p className="mt-3 text-zinc-500 max-w-xs leading-relaxed">
              The agentic operating layer for regulated industries. Made
              quietly, in Zürich and New York.
            </p>
          </div>

          <FooterCol
            title="Platform"
            links={[
              "Interactive demo",
              "Architecture",
              "Evolution model",
              "Changelog",
            ]}
          />
          <FooterCol
            title="Industries"
            links={[
              "Finance",
              "Legal",
              "AI Compliance",
              "Life Sciences",
            ]}
          />
          <FooterCol
            title="Company"
            links={["Manifesto", "Security", "Press", "Careers"]}
          />
        </div>

        <div className="mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-600">
            © 2025 Inferens Systems · All rights reserved
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-600">
            Built for operators who refuse chaos
          </span>
        </div>
      </div>
    </footer>
  );
};

const FooterCol = ({ title, links }) => (
  <div className="col-span-6 md:col-span-2 lg:col-span-2">
    <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-500 mb-4">
      {title}
    </div>
    <ul className="space-y-2.5">
      {links.map((l) => (
        <li key={l}>
          <a
            href="#"
            className="editorial-link text-zinc-300 hover:text-white transition-colors"
          >
            {l}
          </a>
        </li>
      ))}
    </ul>
  </div>
);

export default FooterCTA;
