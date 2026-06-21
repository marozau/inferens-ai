# Inferens.ai — Product Requirements Document

## Original Problem Statement
Build a landing page: emergent competitor but for operational processes. Agentic platform that learns with a user. Interactive landing page. Focus on learning, knowledge and evolution. Solves operations burden in regulatory industries.

## User Choices (verbatim)
- Target: Financial Services, Banking, Legal/Compliance — **AI regulations compliance is the selling point**
- Brand: **Inferens.ai**
- Interactive element: combined chat demo + workflow builder + scroll-driven knowledge graph
- Metaphor: **"knowledge building and evolution that eventually tames chaos into order"**
- Aesthetic: **Dark, editorial, premium (Linear/Vercel style)**
- Backend: **None** — purely a static marketing page

## Architecture
- **Frontend**: React 19 + Tailwind + framer-motion. Pure client-side; no backend, no MongoDB.
- **Routing**: single `/` route → `Landing.jsx`.
- **Composition**: `Header` → `Hero` (background `ChaosToOrderGraph`) → `InteractiveDemo` → `WorkflowBuilder` → `Evolution` → `Industries` → `TrustBadges` → `FooterCTA`.
- **Type**: marketing landing page.

## User Personas
- **Compliance Operator** (Finance/Legal/AI governance) — primary visitor; wants to see *how* the agent reduces manual review burden.
- **VP Risk / GC** — buyer persona; wants trust signals (SOC2, EU AI Act, ISO 42001) and a clear architecture story.
- **Operations Lead at AI-first startup** — needs help operationalising the EU AI Act / NIST AI RMF.

## Core Requirements (static)
1. Dark, editorial, premium aesthetic with Playfair Display + IBM Plex Sans/Mono.
2. "Chaos → Order" running metaphor across hero (background graph) and the live knowledge graph in the demo.
3. Interactive demo with auto-typing prompts, sequential step lighting, and an animated knowledge graph.
4. Bento "Architecture / Control Room" grid for Ingest / Infer / Orchestrate / Attest.
5. Vertical evolution timeline with scroll-driven progress beam.
6. Industries section (Finance, Legal, AI Compliance featured, Life Sciences) with framework chips.
7. Trust marquee (SOC 2, ISO 27001, ISO 42001, GDPR, EU AI Act, HIPAA, NIST AI RMF, PCI DSS, FedRAMP).
8. Final CTA + footer; mailto:hello@inferens.ai.

## Implemented (2025-12-21)
- All sections above are live and verified by testing agent (frontend success rate 100%).
- Fixed pre-existing template breakage: pinned `webpack-dev-server` resolution to `4.15.2` (CRA 5 incompatible with v5).
- No backend required.

## Prioritised Backlog
- **P1** — Add subtle pause-on-hover for scenario auto-advance in `InteractiveDemo` (testing-agent suggestion).
- **P1** — Add `aria-hidden` on the marquee duplicate set in `TrustBadges` for cleaner a11y / E2E.
- **P2** — Add "Manifesto" route with long-form editorial copy (linked in footer).
- **P2** — Add a (still static) ROI calculator section: input # of compliance reviews/month → projected hours saved.
- **P2** — Add waitlist form (would require minimal backend or Resend integration) — currently mailto only.
- **P3** — Replace one-off Unsplash images in industries cards with custom-art-directed cinemagraphs.
- **P3** — Add a lightweight pricing / "Design Partner" tier table.

## Next Action Items
- Optional polish pass on the two P1 items above if user requests.
- If user wants a real waitlist capture, add a Resend (email) integration via `integration_playbook_expert_v2`.
