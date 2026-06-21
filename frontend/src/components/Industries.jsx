import React from "react";
import { motion } from "framer-motion";
import {
  Landmark,
  Scale,
  ShieldAlert,
  Stethoscope,
  ArrowUpRight,
} from "lucide-react";

const INDUSTRIES = [
  {
    id: "finance",
    icon: <Landmark size={16} strokeWidth={1.5} />,
    title: "Finance & Banking",
    body: "AML, KYC, MiCA, SR 11-7 model risk. Inferens shadows your control owners and never forgets a counterparty.",
    frameworks: ["MiCA", "Basel III", "AML 6", "SR 11-7"],
    image:
      "https://images.unsplash.com/photo-1526289034009-0240ddb68ce3?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
  },
  {
    id: "legal",
    icon: <Scale size={16} strokeWidth={1.5} />,
    title: "Legal & Privacy",
    body: "Contract diligence, GDPR DSARs, e-discovery. Build a memory of every clause that has ever been litigated.",
    frameworks: ["GDPR", "DORA", "FRCP", "DSAR"],
    image:
      "https://images.unsplash.com/photo-1505664194779-8beaceb93744?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
  },
  {
    id: "ai-compliance",
    icon: <ShieldAlert size={16} strokeWidth={1.5} />,
    title: "AI Compliance",
    body: "EU AI Act, NIST AI RMF, ISO 42001. The only operating layer that treats AI governance as code, not policy PDFs.",
    frameworks: ["EU AI Act", "NIST AI RMF", "ISO 42001", "Colorado AI"],
    image:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
    featured: true,
  },
  {
    id: "lifesciences",
    icon: <Stethoscope size={16} strokeWidth={1.5} />,
    title: "Life Sciences",
    body: "GxP, FDA 21 CFR Part 11, EMA submissions. Validate, attest, and submit — without losing a week to formatting.",
    frameworks: ["21 CFR Part 11", "GxP", "EMA", "ICH E6 R3"],
    image:
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
  },
];

const Industries = () => {
  return (
    <section
      id="industries"
      data-testid="industries-section"
      className="relative py-28 md:py-36 border-t border-white/5"
    >
      <div className="editorial-container">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between mb-16 gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-5">
              <Landmark
                size={14}
                strokeWidth={1.5}
                className="text-amber-400"
              />
              <span className="section-label">Where Inferens operates</span>
            </div>
            <h2 className="font-display text-4xl md:text-5xl lg:text-6xl leading-[1.05] text-white tracking-tight">
              Built for industries that{" "}
              <span className="italic text-zinc-300">cannot afford</span> to
              guess.
            </h2>
          </div>
          <p className="text-zinc-400 max-w-md leading-relaxed">
            AI is the most regulated technology of the decade. Inferens is the
            only operating layer designed to be auditable from the first byte.
          </p>
        </div>

        <div className="grid grid-cols-12 gap-4 md:gap-5">
          {INDUSTRIES.map((ind, i) => (
            <IndustryCard key={ind.id} ind={ind} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
};

const IndustryCard = ({ ind, i }) => {
  const isFeatured = ind.featured;
  return (
    <motion.a
      href="#contact"
      data-testid={`industry-card-${ind.id}`}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{
        duration: 0.7,
        delay: i * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -4 }}
      className={`group relative overflow-hidden rounded-2xl border ${
        isFeatured
          ? "border-amber-400/30 col-span-12 lg:col-span-6 row-span-2"
          : "border-white/10 col-span-12 md:col-span-6 lg:col-span-3"
      } bg-zinc-950 hover:border-white/30 transition-all duration-500 min-h-[280px] flex flex-col`}
    >
      {/* Background image */}
      <div className="absolute inset-0 opacity-20 group-hover:opacity-30 transition-opacity duration-700">
        <img
          src={ind.image}
          alt=""
          className="w-full h-full object-cover grayscale"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/80 to-zinc-950/40" />
      </div>

      <div className="relative z-10 p-6 md:p-7 flex flex-col h-full">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-amber-400">
            {ind.icon}
            <span className="section-label">
              {String(i + 1).padStart(2, "0")} · Sector
            </span>
          </div>
          <ArrowUpRight
            size={16}
            strokeWidth={1.5}
            className="text-zinc-500 group-hover:text-amber-400 group-hover:rotate-45 transition-all duration-500"
          />
        </div>

        <h3
          className={`font-display ${
            isFeatured
              ? "text-3xl md:text-4xl lg:text-5xl"
              : "text-xl md:text-2xl"
          } text-white tracking-tight leading-tight mt-6`}
        >
          {ind.title}
        </h3>

        <p
          className={`mt-3 ${
            isFeatured ? "text-base md:text-lg" : "text-sm"
          } text-zinc-400 leading-relaxed flex-1 ${
            isFeatured ? "max-w-md" : ""
          }`}
        >
          {ind.body}
        </p>

        <div className="mt-6 flex flex-wrap gap-1.5">
          {ind.frameworks.map((f) => (
            <span
              key={f}
              className="font-mono text-[10px] uppercase tracking-[0.18em] px-2 py-1 border border-white/10 text-zinc-400 rounded-full"
            >
              {f}
            </span>
          ))}
        </div>
      </div>
    </motion.a>
  );
};

export default Industries;
