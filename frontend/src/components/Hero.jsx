import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";
import GeodesicChaos from "@/components/GeodesicChaos";
import { RevealText } from "@/components/AnimatedNumber";
import AnimatedNumber from "@/components/AnimatedNumber";
import MagneticButton from "@/components/MagneticButton";

const Hero = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0.3]);
  const graphScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);

  return (
    <section
      ref={ref}
      data-testid="hero-section"
      className="relative min-h-screen pt-36 md:pt-44 pb-24 md:pb-32 overflow-hidden"
    >
      {/* Background geodesic chaos→order (WebGL) */}
      <motion.div
        style={{ scale: graphScale }}
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        data-testid="hero-graph-bg"
      >
        <div className="absolute inset-0 opacity-[0.55]">
          <GeodesicChaos
            autoRun
            initialProgress={0}
            runDelay={0.4}
            runDuration={3.4}
          />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(9,9,11,0.45)_55%,#09090b_90%)]" />
        <div className="absolute inset-x-0 bottom-0 h-60 bg-gradient-to-b from-transparent to-[#09090b]" />
      </motion.div>

      {/* Parallax content */}
      <motion.div
        style={{ y: heroY, opacity: heroOpacity }}
        className="editorial-container relative z-10"
      >
        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center gap-4 mb-14"
        >
          <span className="inline-flex h-2 w-2 rounded-full bg-amber-400 node-pulse" />
          <span className="section-label" data-testid="hero-eyebrow">
            v0.4 · Agentic OS for regulated operations
          </span>
          <span className="flex-1 hidden md:block divider-line" />
          <span className="hidden md:inline section-label">
            Zürich / New York
          </span>
        </motion.div>

        <div className="grid grid-cols-12 gap-y-14 lg:gap-x-10">
          {/* Headline */}
          <div className="col-span-12 lg:col-span-8">
            <h1
              data-testid="hero-heading"
              className="font-display text-balance text-[52px] sm:text-[78px] md:text-[104px] lg:text-[140px] leading-[0.92] tracking-[-0.03em] text-white"
            >
              <span className="block">
                <RevealText delay={0.2}>Tame</RevealText>{" "}
                <RevealText
                  delay={0.4}
                  className="italic font-normal text-zinc-300"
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
                  initial={{ opacity: 0, pathLength: 0 }}
                  animate={{ opacity: 1, pathLength: 1 }}
                  transition={{
                    delay: 1.8,
                    duration: 1.6,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  aria-hidden
                  viewBox="0 0 600 18"
                  className="absolute -bottom-3 left-0 w-[78%] md:w-[60%] h-3 text-amber-400/80"
                  preserveAspectRatio="none"
                >
                  <motion.path
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{
                      delay: 1.8,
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
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 1.6,
                duration: 1.1,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="mt-14 max-w-2xl text-zinc-400 text-base md:text-lg leading-relaxed"
              data-testid="hero-subheading"
            >
              Inferens is an agentic platform that{" "}
              <em className="text-white not-italic">learns your compliance workflows</em>,
              infers context across thousands of documents, and orchestrates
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
                href="#interaction"
                testid="hero-cta-primary"
                variant="primary"
              >
                Simulate the agent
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

          {/* Metrics */}
          <motion.aside
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            className="col-span-12 lg:col-span-4 lg:pl-12 lg:border-l border-white/5"
          >
            <div className="flex flex-col gap-12 lg:pt-2">
              <Metric
                label="Documents ingested / day"
                value={14802}
                trend="+318% vs last quarter"
                testid="metric-ingest"
              />
              <Metric
                label="Knowledge edges formed"
                value={2.1}
                suffix="M"
                trend="across 47 frameworks"
                isFloat
                testid="metric-edges"
              />
              <Metric
                label="Mean time to control"
                customDisplay="3m 12s"
                trend="from 9 hours, manual"
                testid="metric-mttc"
              />
            </div>
          </motion.aside>
        </div>

        {/* Caption strip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.2, duration: 1.4 }}
          className="mt-28 flex items-center gap-6 text-zinc-500"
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
      </motion.div>
    </section>
  );
};

const Metric = ({
  label,
  value,
  trend,
  testid,
  customDisplay,
  isFloat,
  suffix,
}) => (
  <div data-testid={testid} className="flex flex-col gap-2">
    <span className="section-label">{label}</span>
    <span className="font-display text-5xl md:text-6xl text-white leading-none tracking-tight">
      {customDisplay ? (
        customDisplay
      ) : (
        <AnimatedNumber
          value={value}
          format={
            isFloat
              ? (v) => v.toFixed(1)
              : (v) => Math.round(v).toLocaleString()
          }
          suffix={suffix || ""}
        />
      )}
    </span>
    <span className="font-mono text-[12px] text-amber-400/80 tracking-wide">
      {trend}
    </span>
  </div>
);

export default Hero;
