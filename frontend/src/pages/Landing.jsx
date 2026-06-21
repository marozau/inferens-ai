import React, { useEffect } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import InteractiveDemo from "@/components/InteractiveDemo";
import WorkflowBuilder from "@/components/WorkflowBuilder";
import Evolution from "@/components/Evolution";
import Industries from "@/components/Industries";
import TrustBadges from "@/components/TrustBadges";
import FooterCTA from "@/components/FooterCTA";

const Landing = () => {
  useEffect(() => {
    document.documentElement.classList.add("dark");
    document.body.style.background = "#09090b";
  }, []);

  return (
    <main
      data-testid="landing-page"
      className="relative bg-[#09090b] text-white selection:bg-amber-400/30"
    >
      <Header />
      <Hero />
      <Divider label="01 — Interaction" />
      <InteractiveDemo />
      <Divider label="02 — Architecture" />
      <WorkflowBuilder />
      <Divider label="03 — Evolution" />
      <Evolution />
      <Divider label="04 — Industries" />
      <Industries />
      <TrustBadges />
      <FooterCTA />
    </main>
  );
};

const Divider = ({ label }) => (
  <div className="editorial-container py-2">
    <div className="flex items-center gap-6">
      <span className="section-label whitespace-nowrap">{label}</span>
      <div className="divider-line" />
    </div>
  </div>
);

export default Landing;
