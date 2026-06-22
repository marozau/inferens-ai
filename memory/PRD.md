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

## System-wide luxe depth + soft corners (2026-02-22)
- New CSS classes: `.title-luxe` (smaller chiseled shade for secondary titles, 18–36px) and `.eyebrow-luxe` (subtle three-layer halo for mono caps).
- Applied `title-luxe` to: profile names + `SOUL.md` italic, workflow step titles + chapter cards, compliance card titles, evolution card titles, memory tier titles, vision row topics.
- Applied `eyebrow-luxe` to: hero eyebrow (replacing inline shadow), Stage `n · NAME` row, evolution kickers, memory tier tech labels, vision header + mobile labels, workflow card numbers + labels, FinalCTA pitch label + trust row, footer column titles.
- Soft rounded corners: every section card / table / sample-query block bumped from `rounded-[2px]` to `rounded-2xl`. Footer logo mark `rounded-[9px]` → `rounded-xl`.
- Removed FinalCTA H2's competing inline `textShadow` so the unified `hero-headline-luxe` takes over.
- Fixed the `ChaosToOrder` stage H2 — was using legacy `font-display text-white` (pure white, no chiseled depth). Replaced with the standard `font-zodiak font-headline hero-headline-luxe text-[#F1EADD]` stack so it matches the hero.
- Applied `hero-headline-luxe` (em-based chiseled shade) to every major section H2: `SelfEvolution`, `MemoryLayers`, `Profiles`, `WorkflowTransform`, `ComplianceGrid`, `SixMonthVision`, `FinalCTA`. Headlines now read as a unified editorial system end-to-end.

## Headline unification (2026-02-22)

## Mobile readability pass (2026-02-22)
Anticipated and addressed three root causes of poor mobile legibility (a single text-shadow couldn't fight a full-viewport plasma sphere):
- **Sun re-composed on mobile**: smaller (R 3.4 → 2.6), pushed up and back (Y 2.8 → 5.4, Z −1.6 → −3.8) so it crowns the top of the viewport like a rising celestial body and leaves a clean dark editorial zone below.
- **Mobile scrim rebuilt**: a two-layer scrim (strong 70%-coverage linear + radial soft-edge from the top) replaces the old weak bottom fade, plus a dedicated localised wash over the header + eyebrow row.
- **Headline halo strengthened on mobile**: extra two-layer dark halo (0/0 at 0.18em + 0.45em blur) added under `@media max-width: 767px` so glyphs burn through any residual sun bleed. Desktop keeps the lighter luxury stack.
- **Subhead got a layered halo**: 1px contact + 12px bloom + 22px halo (was a single 16px blur) so body copy stays readable against any background.
- **Eyebrow row got a three-layer halo** so the mono caps don't dissolve on the sun.

## Hero headline depth (2026-02-22)
- Added a six-layer luxury text-shadow stack to the H1 in `Hero.jsx`: warm top highlight (1px) + close contact shadow + mid lift + deep drop + ambient halo. Makes the letters read as chiseled volume against both the dark void and the bright plasma sphere.
- Added `paint-order: stroke fill` + a hairline 0.5px warm-dark stroke for crisper edge definition on bright surfaces.

## Hero particle quality pass (2026-02-22 — second iteration)
- Replaced point-sprite frag shader with a soft three-layer Gaussian kernel (core + bloom + halo), `if (d > 0.5) discard;` for a perfect circular boundary → no GPU square-clipping artefacts.
- Capped point size via `uMaxSize` uniform (38px desktop / 28px mobile) and shrank base size + boosted count (16k desktop / 9k mobile) for a denser, finer champagne-bokeh feel.
- Added per-particle hue jitter (champagne ↔ amber) and a rare four-arm diffraction-spike sparkle on ~1.5% of particles for the "every particle is a masterpiece" feel.
- Switched to premultiplied-additive blending via `CustomBlending (One, One)` with the frag pre-multiplying `col *= a * vA * 0.62` — clean energy summation, true zero on fade.
- Tightened the fade curve: starts at e=0.70 and is fully gone by e=0.95 → no leftover glints at full ignition.
- Made the auto-run `setTimeout` cancellable in cleanup (StrictMode-safe).

## Next Action Items
- User verification of the new hero intro + sun (no halo, no flares).
- Optional polish: tune scene scales/cameras per panel after seeing them at full scroll.

## Notes for Future Agents
- The single-canvas pattern is critical: spawning per-section WebGL contexts will hit browser limits.
- Z-stack: section bg < section content (z:10) < SectionVisuals canvas (z:30) < Header (z:50) < Cursor (z:9999).
- Canvas auto-discovers `[data-viz]` elements at mount time; if you add a new section, just include a `<VizPanel mode="..."/>` and (optionally) a new builder in `BUILDERS` map.
