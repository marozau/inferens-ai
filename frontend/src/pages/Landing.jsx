import React, { useEffect, Suspense, lazy } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import SmoothScroll from "@/components/SmoothScroll";
import Cursor from "@/components/Cursor";

// Below-the-fold sections are heavy (three.js scenes, framer-motion stacks).
// Code-split them so the initial bundle stays lean and TTI lands faster.
const ChaosToOrder = lazy(() => import("@/components/ChaosToOrder"));
const SelfEvolution = lazy(() => import("@/components/SelfEvolution"));
const MemoryLayers = lazy(() => import("@/components/MemoryLayers"));
const Profiles = lazy(() => import("@/components/Profiles"));
const WorkflowTransform = lazy(() => import("@/components/WorkflowTransform"));
const ComplianceGrid = lazy(() => import("@/components/ComplianceGrid"));
const SixMonthVision = lazy(() => import("@/components/SixMonthVision"));
const FinalCTA = lazy(() => import("@/components/FinalCTA"));
const SectionVisualsHost = lazy(() => import("@/components/SectionVisuals"));

const Landing = () => {
  useEffect(() => {
    document.documentElement.classList.add("dark");
    document.body.style.background = "#050402";
  }, []);

  return (
    <>
      <SmoothScroll />
      <Cursor />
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
        <Suspense fallback={null}>
          <SectionVisualsHost />
          <ChaosToOrder />
          <SelfEvolution />
          <MemoryLayers />
          <Profiles />
          <WorkflowTransform />
          <ComplianceGrid />
          <SixMonthVision />
          <FinalCTA />
        </Suspense>
      </main>
    </>
  );
};

export default Landing;
