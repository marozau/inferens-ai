import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";
import SolarChaos from "@/components/SolarChaos";
import { RevealText } from "@/components/AnimatedNumber";
import MagneticButton from "@/components/MagneticButton";

/**
 * Hero
 *
 * Layout: left editorial column (eyebrow → H1 → subhead → CTAs) over a full-bleed
 * solar coalescence visual. A diagonal scrim keeps the type legible against the
 * sun's glow. The sun is offset to the right of the viewport via the Three.js
 * group's world position.
 *
 * No fabricated stats — just type, motion, and an honest trust strip.
 */
const Hero = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.25]);

  return (
    <section
      ref={ref}
      data-testid="hero-section"
      className="relative min-h-screen pt-32 md:pt-36 pb-28 md:pb-32 overflow-hidden"
      style={{
        background:
          "radial-gradient(120% 90% at 50% 30%, #14100A 0%, #0A0805 52%, #050402 100%)",
      }}
    >
      {/* WebGL solar background */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        data-testid="hero-graph-bg"
      >
        <div className="absolute inset-0">
          <SolarChaos autoRun initialProgress={0} runDelay={0.6} runDuration={7.4} />
        </div>
        {/* left scrim — strong protection for editorial column.
            Sun now handles its own atmospheric layering via shader, so the
            previous mix-blend-multiply vignette + warm ambient are removed
            — they were crushing the new plasma sphere. */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(100deg, rgba(5,4,2,0.92) 0%, rgba(5,4,2,0.78) 28%, rgba(5,4,2,0.32) 50%, rgba(5,4,2,0) 70%)",
          }}
        />
        {/* mobile scrim */}
        <div
          className="absolute inset-0 md:hidden"
          style={{
            background:
              "linear-gradient(0deg, rgba(6,4,2,0.94) 0%, rgba(6,4,2,0.55) 38%, rgba(6,4,2,0) 70%)",
          }}
        />
        {/* top fade for navbar */}
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#05040288] to-transparent" />
        {/* bottom fade into next section */}
        <div className="absolute inset-x-0 bottom-0 h-60 bg-gradient-to-b from-transparent to-[#050402]" />
      </div>

      {/* Content */}
      <motion.div
        style={{ y: heroY, opacity: heroOpacity }}
        className="editorial-container relative z-10"
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center gap-4 mb-14"
        >
          <span className="inline-flex h-2 w-2 rounded-full bg-[#FFB454] node-pulse" />
          <span
            className="font-mono text-[11px] tracking-[0.34em] uppercase text-[#C9A86A]"
            data-testid="hero-eyebrow"
          >
            v0.4 · Agentic OS for regulated operations
          </span>
        </motion.div>

        <div className="grid grid-cols-12 gap-y-14">
          <div className="col-span-12 lg:col-span-9">
            <h1
              data-testid="hero-heading"
              className="font-zodiak font-headline text-balance text-[52px] sm:text-[78px] md:text-[104px] lg:text-[132px] leading-[0.94] tracking-[-0.002em] text-[#F1EADD]"
              style={{
                fontWeight: 400,
                // Luxury chiseled/embossed depth — readable on both dark
                // void and the bright sun. Stack: warm top-highlight + close
                // contact shadow + mid lift + deep drop + ambient halo.
                textShadow: [
                  "0 1px 0 rgba(255,238,210,0.18)",
                  "0 2px 0 rgba(0,0,0,0.55)",
                  "0 4px 10px rgba(0,0,0,0.55)",
                  "0 12px 28px rgba(0,0,0,0.55)",
                  "0 22px 46px rgba(0,0,0,0.40)",
                  "0 0 38px rgba(18,8,0,0.45)",
                ].join(", "),
                paintOrder: "stroke fill",
                WebkitTextStroke: "0.5px rgba(20,12,4,0.35)",
              }}
            >
              <span className="block">
                <RevealText delay={0.2}>Tame</RevealText>{" "}
                <RevealText
                  delay={0.4}
                  className="italic font-medium"
                >
                  the chaos
                </RevealText>
              </span>
              <span className="block mt-2">
                <RevealText delay={0.7}>of regulatory</RevealText>
              </span>
              <span className="block mt-2 relative">
                <RevealText delay={1.0}>operations.</RevealText>
                <motion.svg
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.9, duration: 1.0 }}
                  aria-hidden
                  viewBox="0 0 600 18"
                  className="absolute -bottom-3 left-0 w-[70%] md:w-[58%] h-3 text-[#FFB454]/70"
                  preserveAspectRatio="none"
                >
                  <motion.path
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{
                      delay: 1.9,
                      duration: 1.6,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    d="M2 12 C 140 2, 320 18, 598 6"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    fill="none"
                  />
                </motion.svg>
              </span>
            </h1>

            <motion.p
              data-testid="hero-subheading"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 1.6,
                duration: 1.1,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="mt-12 max-w-2xl text-[15px] md:text-[17px] leading-[1.65] text-[#C2B9A6] font-switzer"
              style={{
                textShadow: "0 1px 16px rgba(0,0,0,0.7)",
              }}
            >
              Inferens is an agentic platform that{" "}
              <em className="not-italic text-[#F1EADD] font-medium">
                learns your compliance workflows
              </em>
              , infers context across thousands of documents, and orchestrates
              operations into structured, auditable order — for finance, legal,
              and AI-regulated industries.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 1.9,
                duration: 1.0,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="mt-14 flex flex-col sm:flex-row items-start sm:items-center gap-5"
            >
              <MagneticButton
                href="#evolution"
                testid="hero-cta-primary"
                variant="primary"
              >
                See the loop
              </MagneticButton>

              <MagneticButton
                href="#chaos-to-order"
                testid="hero-cta-secondary"
                variant="secondary"
                icon={false}
              >
                How it learns
                <ArrowDown size={16} strokeWidth={1.5} />
              </MagneticButton>
            </motion.div>
          </div>
        </div>

        {/* Trust strip — operators only, no fabricated metrics */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.2, duration: 1.4 }}
          className="mt-24 flex items-center gap-6 text-zinc-500"
        >
          <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#8C8270] whitespace-nowrap">
            Operated in regulated industries
          </span>
          <div className="flex-1 h-px bg-[linear-gradient(to_right,transparent,rgba(201,168,106,0.18),transparent)]" />
          <div className="hidden md:flex items-center gap-6 font-mono text-[11px] uppercase tracking-[0.22em] text-[#8C8270]">
            <span>EU AI Act</span>
            <span className="text-[#5A5345]">·</span>
            <span>ISO 42001</span>
            <span className="text-[#5A5345]">·</span>
            <span>NIST AI RMF</span>
            <span className="text-[#5A5345]">·</span>
            <span>DORA</span>
            <span className="text-[#5A5345]">·</span>
            <span>SR 11-7</span>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Hero;
