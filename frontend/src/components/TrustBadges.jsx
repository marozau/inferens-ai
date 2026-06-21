import React from "react";

const BADGES = [
  "SOC 2 Type II",
  "ISO 27001",
  "ISO 42001",
  "GDPR",
  "EU AI Act",
  "HIPAA",
  "NIST AI RMF",
  "PCI DSS",
  "FedRAMP Moderate",
];

const TrustBadges = () => {
  return (
    <section
      data-testid="trust-badges-grid"
      className="relative py-20 border-t border-b border-white/5 overflow-hidden"
    >
      <div className="editorial-container mb-10">
        <div className="flex items-center gap-6">
          <span className="section-label whitespace-nowrap">
            Trust · Attested
          </span>
          <div className="flex-1 divider-line" />
        </div>
      </div>

      <div className="relative overflow-hidden">
        <div className="flex animate-marquee gap-16 whitespace-nowrap">
          {[...BADGES, ...BADGES].map((b, i) => (
            <div
              key={i}
              data-testid={`badge-${b.toLowerCase().replace(/[^a-z0-9]/g, "")}`}
              className="flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.28em] text-zinc-400 hover:text-amber-300 transition-colors"
            >
              <span className="h-1 w-1 rounded-full bg-amber-400/60" />
              {b}
            </div>
          ))}
        </div>

        {/* Edge fades */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#09090b] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#09090b] to-transparent" />
      </div>
    </section>
  );
};

export default TrustBadges;
