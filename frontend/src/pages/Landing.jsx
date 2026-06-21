import React, { useEffect } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import ChaosToOrder from "@/components/ChaosToOrder";
import SelfEvolution from "@/components/SelfEvolution";
import MemoryLayers from "@/components/MemoryLayers";
import Profiles from "@/components/Profiles";
import WorkflowTransform from "@/components/WorkflowTransform";
import ComplianceGrid from "@/components/ComplianceGrid";
import SixMonthVision from "@/components/SixMonthVision";
import FinalCTA from "@/components/FinalCTA";
import SmoothScroll from "@/components/SmoothScroll";
import Cursor from "@/components/Cursor";
import SectionVisualsHost from "@/components/SectionVisuals";

const Landing = () => {
  useEffect(() => {
    document.documentElement.classList.add("dark");
    document.body.style.background = "#050402";
  }, []);

  return (
    <>
      <SmoothScroll />
      <Cursor />
      <SectionVisualsHost />
      <div
        className="global-grain"
        aria-hidden="true"
        data-testid="film-grain"
      />

      <main
        data-testid="landing-page"
        className="relative bg-[#050402] text-[#F1EADD] selection:bg-[#FFB454]/30"
      >
        <Header />
        <Hero />
        <ChaosToOrder />
        <SelfEvolution />
        <MemoryLayers />
        <Profiles />
        <WorkflowTransform />
        <ComplianceGrid />
        <SixMonthVision />
        <FinalCTA />
      </main>
    </>
  );
};

export default Landing;
