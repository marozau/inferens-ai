# Inferens.ai — Product Requirements Document

## Original Problem Statement
Build a landing page: emergent competitor but for operational processes. Agentic platform that learns with a user. Interactive landing page. Focus on learning, knowledge and evolution. Solves operations burden in regulatory industries.

## User Choices (verbatim)
- Target: Financial Services, Banking, Legal/Compliance — **AI regulations compliance is the selling point**
- Brand: **Inferens.ai**
- Metaphor: **"knowledge building and evolution that eventually tames chaos into order"**
- Aesthetic: **Dark, editorial, premium ("warm obsidian" luxury — Cormorant + champagne accents)**
- Backend: **None** — purely a static marketing page
- "do not change 1st and 2nd screens" (Hero + Chaos→Order)
- Final pitch: "The only AI agent that gets better at your job every day — under an auditable governance layer."

## Architecture
- **Frontend-only** React 19 + Tailwind + framer-motion + **Three.js (WebGL)**.
- Pure client-side; no backend, no MongoDB.
- Single `/` route → `Landing.jsx`.
- **Composition**: `Header` → `Hero` (SolarChaos WebGL) → `ChaosToOrder` (5-stage scrollytelling) → `SelfEvolution` (+ loop viz) → `MemoryLayers` (+ memory viz) → `Profiles` (+ profiles viz) → `WorkflowTransform` (+ workflows viz) → `ComplianceGrid` (+ compliance viz) → `SixMonthVision` (+ roadmap viz) → `FinalCTA` (+ ignite viz).

## Visual System (2026-02 update)
- **Single-canvas multi-viewport WebGL** (`SectionVisuals.jsx`): one fixed full-window `<canvas>` at z:1 with `pointer-events:none`. Uses scissor + viewport per `<div data-viz="...">` to render up to 7 distinct Three.js scenes (`loop`, `profiles`, `memory`, `workflows`, `compliance`, `roadmap`, `ignite`) — each scene **acts as the full background of its section** rather than a boxed panel. Drastically cheaper than spawning 7 WebGL contexts.
- `VizPanel` is now an invisible `absolute inset-0` anchor placed as the first child of each section, so the scene fills section bounds and scrolls with section content naturally (via per-frame `getBoundingClientRect`).
- Section text (`editorial-container z:10`) sits above the canvas (`z:1`) → text always readable; cards/tables with solid bg occlude the canvas where they overlap, visual peeks around them.
- Screens 1 & 2 (Hero `SolarChaos` + `ChaosToOrder`) untouched per user request.

## Implemented (2026-02-XX)
- Single global canvas mounted in `Landing.jsx` via `SectionVisualsHost`.
- `<VizPanel mode="..." />` embedded in: `SelfEvolution`, `MemoryLayers`, `Profiles`, `WorkflowTransform`, `ComplianceGrid`, `SixMonthVision`, `FinalCTA`.
- Final pitch copy already matches user-requested line.
- Canvas z-index 30, sits beneath fixed Header (z:50) and Cursor (z:9999).
- Drag-to-rotate interactions per viz panel (window-level pointer handlers).
- `ignite` panel auto-runs on first mount and replays on click.
- All scenes confirmed visually via Playwright screenshots: hero, chaos, evolution loop, memory strata, profiles trio (cube/diamond/sphere), workflows path, compliance geodesic, roadmap trajectory, final ignite.

### Performance pass (2026-02-XX)
- `IntersectionObserver` (rootMargin 120px) marks panel visibility — no per-frame `getBoundingClientRect()` for off-screen widgets; updates + WebGL render skipped.
- RAF loop fully pauses when `document.hidden` or zero panels visible; resumes via IO callback / `visibilitychange`.
- `prefers-reduced-motion` honoured (dt clamped to 0 → static frame).
- `devicePixelRatio` cap lowered 1.75 → 1.5 (~25% pixel-shading savings on retina).
- Point counts trimmed: roadmap dust 1100 → 700, ignite particles 4200 → 3000.
- **Draco compression intentionally NOT used**: all geometry here is procedural `BufferGeometry`; Draco only compresses serialized GLTF/GLB. Adding the loader would cost ~150KB for zero gain.
- `AmbientField` removed from `MemoryLayers`, `SelfEvolution`, `ComplianceGrid` (now hosting `VizPanel` instead).

## Previously Implemented (2025-12 → 2026-01)
- Initial editorial dark theme with Cormorant + IBM Plex Mono.
- Hero with letter-reveal and `SolarChaos.jsx` Three.js sun coalescence.
- `ChaosToOrder` 5-stage scrollytelling.
- Editorial story sections with `AmbientField` backgrounds.
- Unified "warm obsidian" palette.
- All textual `Hermes` → `Inferens` rebrand.

## User Personas
- **Compliance Operator** (Finance/Legal/AI governance).
- **VP Risk / GC** — wants trust signals (SOC2, EU AI Act, ISO 42001).
- **Operations Lead at AI-first startup** — EU AI Act / NIST AI RMF operationalisation.

## Prioritised Backlog
- **P2** — Possibly retire `AmbientField` in sections now hosting a `VizPanel` (currently they coexist; ambient mode is faint).
- **P2** — Manifesto route with long-form editorial copy (linked in footer).
- **P2** — Waitlist capture (would require Resend integration).
- **P3** — Replace any leftover stock imagery with custom-art-directed cinemagraphs.
- **P3** — "Design Partner" tier card (still static).

## Hero refinement (2026-02-22)
- Removed atmosphere/halo shell and corona streamer plane from `SolarChaos.jsx`.
- Removed solar flare arcs (the moving "protuberants").
- Restored the original chaos→sun coalescence intro: ~10k volumetric particles with a radial wavefront (`uFront`) sweeping outward, dust→hot temperature gradient.
- Hid the unlit sun mesh entirely until ignition starts → no "black disk" artefact during the chaos phase.
- Boosted chaos intensity: wider chaos cloud (sp 11–19.5), two-octave swirl (3.6 + 1.4 amplitudes), brighter pre-ignition dust with a slow shimmer so the chaos reads as alive.
- Cross-dissolve: particles fade in the last 22% as the procedural plasma sphere ignites (`uIgn`).
- Hero canvas `pointer-events:none` so CTAs underneath stay clickable.

## Next Action Items
- User verification of the new hero intro + sun (no halo, no flares).
- Optional polish: tune scene scales/cameras per panel after seeing them at full scroll.

## Notes for Future Agents
- The single-canvas pattern is critical: spawning per-section WebGL contexts will hit browser limits.
- Z-stack: section bg < section content (z:10) < SectionVisuals canvas (z:30) < Header (z:50) < Cursor (z:9999).
- Canvas auto-discovers `[data-viz]` elements at mount time; if you add a new section, just include a `<VizPanel mode="..."/>` and (optionally) a new builder in `BUILDERS` map.
