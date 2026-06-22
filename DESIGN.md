# DESIGN.md — Inferens.ai

> The canonical design system for `inferens-landing`. Every visual decision in
> the repo is traceable to a rule below. If you find code that contradicts this
> document, **fix the code, not the doc** — and ping the maintainer if a real
> exception needs to be made.

---

## 0 · The brief

**Warm obsidian luxury** — dark editorial cinema. Old-money trust meets
cosmic awe. Every surface is matte, every glow is intentional, every
detail is chiseled. The product is an agentic OS for regulated operations;
the design must signal *quiet authority*, not techno-noise.

Three governing instincts:

1. **Restraint over excitement.** Static surfaces, considered motion, deep blacks.
2. **Warmth over coolness.** Cream, amber, gold — never blue-grey.
3. **Volume over flatness.** Type is chiseled, hairlines are gold, edges are soft.

---

## 1 · Color system

All values are **warm-biased**. Pure white is forbidden in body copy; pure black is forbidden in backgrounds. We live in the warm-obsidian shadow zone.

### 1.1 Surface

| Token | Hex / RGBA | Where it lives |
|---|---|---|
| `--void` | `#050402` | Page background, WebGL clear color |
| `--obsidian` | `rgba(10, 8, 5, 0.80)` | Card body (always with `backdrop-blur-md`) |
| `--obsidian-2` | `rgba(13, 10, 6, 0.85)` | Card hover state |
| `--ink-mid` | `rgba(5, 4, 2, 0.72)` | Inner panel inside a card (e.g. table header row) |

### 1.2 Type ink

| Token | Hex | Role |
|---|---|---|
| `--ink-1` | `#F1EADD` | **Warm cream** — primary headline ink. Never pure white. |
| `--ink-2` | `#C2B9A6` | Mushroom — body copy |
| `--ink-3` | `#A19684` | Muted body |
| `--ink-4` | `#8C8270` | Quiet mono caps |
| `--ink-5` | `#5A5345` | Disabled / inactive icons |

### 1.3 Accent

| Token | Hex | Role |
|---|---|---|
| `--gold-quiet` | `#C9A86A` | Eyebrow text, hairlines, secondary lines |
| `--gold-hot` | `#FFB454` | Active state, primary CTA fill, icon chip glyph |
| `--gold-line-soft` | `rgba(201, 168, 106, 0.10)` | Card divider hairlines |
| `--gold-line` | `rgba(201, 168, 106, 0.16 – 0.30)` | Borders, separators |
| `--shadow-warm` | `rgba(18, 8, 0, 0.42)` | Warm halo behind H1 over bright surfaces |

### 1.4 Forbidden

- **Pure white** (`#FFFFFF`) in any text role — always warm cream.
- **Purple / violet / pink** in any role. Not a single hex.
- **Teal / cyan** anywhere.
- **Cool greys** (`zinc`, `slate`, `gray` Tailwind families) — replace with warm `#A19684 / #8C8270`.
- **Blue-tinted box-shadows**. Shadows are warm-neutral (`rgba(0,0,0,...)` or `rgba(18,8,0,...)`).
- **Gradient AI-slop** — no pink-purple-blue gradients, ever.

---

## 2 · Typography

Three families, each with a single, deliberate job.

| Family | Role | Class |
|---|---|---|
| **Zodiak** (serif, Fontshare) | Editorial display + sub-titles | `.font-zodiak`, `.font-zodiak.font-headline` |
| **Switzer** (sans, Fontshare) | Body copy | `.font-switzer` (default `<body>`) |
| **Geist Mono** (mono, Vercel) | Eyebrow / metric / code caps | `.font-mono` |

### 2.1 Headline class — `.font-headline`

Apply alongside `.font-zodiak` on H1/H2 only. Lights up Zodiak's stylistic alternates the way luxury type studios do:

```css
font-feature-settings: "ss01","ss02","ss03","dlig","liga","calt","kern";
font-variant-numeric: lining-nums proportional-nums;
```

- `ss02` → single-storey `a` (more refined)
- `ss03` → narrow `g` (cleaner descender)
- `dlig` → discretionary ligatures (`st`, `ct` — sells italic accents)
- Body copy must never set these features.

### 2.2 Scale & specs

| Role | Size (mobile → desktop) | Weight | Tracking | Leading | Class composition |
|---|---|---|---|---|---|
| H1 / Hero | `52 → 132px` | 400 | `-0.002em` | `0.94` | `.font-zodiak .font-headline .hero-headline-luxe text-[#F1EADD]` |
| H2 / Section | `42 → 88px` | 400 | `-0.005em` | `1.00` | same as H1 |
| H3 / Card title | `22 → 32px` | 400–500 | tight | `1.1` | `.font-zodiak .title-luxe text-[#F1EADD]` |
| Quote / italic | `24 → 32px` | 400 italic | tight | `1.25` | `.font-zodiak.italic .title-luxe` |
| Body | `15 → 17px` | 400 | normal | `1.65` | `.font-switzer text-[#C2B9A6]` |
| Eyebrow / mono | `10 – 11px` | 400 | `0.22 – 0.34em` UPPERCASE | tight | `.font-mono .eyebrow-luxe` |

### 2.3 Three depth tiers — `*-luxe`

The signature of the brand. All offsets are **em-based** so the depth scales
with the responsive font-size and never overshoots on mobile.

```css
.hero-headline-luxe  /* H1 / H2 — six-layer chiseled letterpress */
.title-luxe          /* secondary titles (18–36px) — softer four-layer */
.eyebrow-luxe        /* mono caps — three-layer micro-halo */
```

Stack reads as: **warm top highlight → crisp contact shadow → close lift →
mid drop → deep ambient drop → warm halo**. Mobile adds an extra deep dark
halo (`0 0 0.18em` + `0 0 0.45em`) so glyphs burn through any bright
background (e.g. the plasma sun in the hero).

`-webkit-text-stroke` scales with viewport:

| Viewport | Stroke |
|---|---|
| < 768px | `0.35px rgba(20,12,4,0.32)` |
| ≥ 768px | `0.5px rgba(20,12,4,0.34)` |
| ≥ 1024px | `0.65px rgba(20,12,4,0.36)` |

And `paint-order: stroke fill` is mandatory so the stroke sits *behind* the glyph fill (no muddying).

### 2.4 Rules

- Never colour Zodiak with `text-white`. Always `text-[#F1EADD]` or `text-[#C2B9A6]`.
- Italic accent in a headline is allowed for one phrase, max one per line.
- Body copy is **never** centered except inside the ChaosToOrder stage panels.
- Quotes use `text-[#F1EADD]/85` (light italic) + `text-[#F1EADD]` (resolution phrase).

---

## 3 · Spacing & layout

| Token | Value |
|---|---|
| Section vertical padding | `py-32 md:py-40` |
| Container | `max-w-7xl mx-auto px-6 md:px-10` |
| Card padding | `p-6 md:p-7` (compact) · `p-7 md:p-10` (default) |
| Headline → body gap | `mt-12` |
| Body → CTA gap | `mt-12` |
| Card grid gutter (bordered) | `gap-px` |
| Card grid gutter (free) | `gap-6 md:gap-8` |

### 3.1 Layout instinct

- **Left-aligned editorial column** is the default. Centered is reserved for
  ChaosToOrder stage panels (where the focal sphere is the centred subject).
- **Asymmetric grids** preferred over symmetric (12-col with a 7-5 or 8-4 split).
- 2-3× more whitespace than feels comfortable.

---

## 4 · Surfaces

| Surface | Recipe |
|---|---|
| **Card** | `rounded-2xl bg-[#0A0805]/80 backdrop-blur-md p-7 md:p-10` |
| **Card on top of card** | `bg-gradient-to-b from-[#0A0805]/80 to-[#050402]/72` |
| **Bordered grid wrapper** | `rounded-2xl overflow-hidden grid gap-px` |
| **Icon chip** | `inline-flex items-center justify-center h-9 w-9 rounded-full border border-[rgba(201,168,106,0.30)] text-[#FFB454]` |
| **Pill (status / dot)** | `border border-[rgba(201,168,106,0.20)] rounded-full px-3 py-1` |
| **Divider hairline** | `h-px bg-[rgba(201,168,106,0.16)]` |
| **Footer logo mark** | `rounded-xl` (asset is 64×64 SVG) |

### 4.1 Card rules

- **Always** rounded-2xl. Never `rounded-[2px]`, never sharp corners.
- **Always** `backdrop-blur-md`. The obsidian must sit on top of the WebGL backdrop.
- **No drop-shadows on cards.** The obsidian + blur reads as depth on its own. Glow rings on hover are forbidden.
- Hover state = warmer fill (`hover:bg-[#0D0A06]/85`), `transition-colors duration-500`. No transform jitter, no scale.
- Borders use gold-tinted alpha (`rgba(201,168,106,…)`), never white.

### 4.2 Buttons

| Variant | Recipe |
|---|---|
| Primary CTA | Pill, fill `#FFB454`, ink `#050402`, mono caps inside, `hover:bg-[#FFC777]`, `transition-colors duration-500` |
| Ghost | `border border-[rgba(201,168,106,0.28)]`, ink `#F1EADD`, `hover:border-[#C9A86A]` |
| Inline link | `text-[#C9A86A] hover:text-[#FFB454]` with `→` arrow that rotates 45° on hover |

Always include `data-testid`. Always include a leading or trailing `lucide-react` icon (size 14, strokeWidth 1.5) for primary CTAs.

---

## 5 · Iconography

- Library: `lucide-react` only.
- Stroke-width: **1.5** universally. Never 1, never 2.
- Sizes: `14` inside `h-9` chips, `16` in inline contexts, `18` for footer.
- Color: `#FFB454` (active) · `#5A5345` (inactive) · `#C9A86A` (decorative).
- Filled / duotone variants are forbidden.

---

## 6 · Motion language

| Where | Behavior | Library |
|---|---|---|
| Hero plasma sun | 16k volumetric particles coalesce via radial wavefront into a procedural plasma sphere (~7.4s ease-in-out) | Custom Three.js (`SolarChaos.jsx`) |
| Section backdrops | Multi-viewport Three.js shaders, paused via `IntersectionObserver` when off-screen | `SectionVisuals.jsx` |
| Page scroll | Smooth scroll (Lenis-compatible CSS hooks present) | `lenis` |
| Header | Scroll-shrink + hide-on-scroll-down / reveal-on-scroll-up | `framer-motion` |
| Entrance reveals | `RevealText` staggered word-mask reveal, `motion.div` opacity + y | `framer-motion` |
| Cards / buttons | `transition-colors duration-500`, never `transition-all` | CSS |
| Custom cursor (desktop) | 40px ring, grows to 64px gold ring over interactive elements; CSS `transition` curves `var(--ease-lux)` | CSS + JS |

### 6.1 Easing curves

```css
--ease-lux:    cubic-bezier(0.16, 1, 0.3, 1);   /* default — out-luxury */
--ease-luxout: cubic-bezier(0.65, 0, 0.35, 1);  /* in-out for symmetric moves */
```

Always prefer `--ease-lux`. Linear is forbidden except for infinite loops (e.g. WebGL `requestAnimationFrame` time uniforms).

### 6.2 Reduced motion

- `prefers-reduced-motion: reduce` must snap WebGL scenes to their end state and disable entrance reveals.
- `SolarChaos.jsx` already implements this — copy the pattern for any new motion scene.

---

## 7 · Texture & atmosphere

Two ambient overlays applied at the root:

- **`.global-grain`** — 5%-opacity SVG fractal-noise overlay, mix-blend `overlay`, animated 6-step shift on an 8-second loop. Sits at `z-index: 2147483646`. Gives every surface a film-grain texture.
- **`.scanlines`** (opt-in via class) — 1.2% white horizontal lines every 3px. Use on technical panels (e.g. the auditor query block).

Never disable global-grain. The grain is what makes obsidian feel like obsidian, not paint.

---

## 8 · Component recipes

### 8.1 Section header pattern

```jsx
<motion.div className="flex items-center gap-4">
  <span className="h-1.5 w-1.5 rounded-full bg-[#FFB454]" />
  <span className="font-mono eyebrow-luxe text-[11px] uppercase tracking-[0.34em] text-[#C9A86A]">
    01 · The loop
  </span>
</motion.div>
<h2 className="mt-8 font-zodiak font-headline hero-headline-luxe text-[44px] md:text-[68px] lg:text-[88px] leading-[1.0] tracking-[-0.005em] text-[#F1EADD]">
  Section headline here.
</h2>
<p className="mt-12 max-w-2xl text-[15px] md:text-[17px] leading-[1.65] text-[#C2B9A6] font-switzer">
  Sub-headline body copy, never centered.
</p>
```

### 8.2 Card pattern

```jsx
<motion.div className="group relative rounded-2xl bg-[#0A0805]/80 backdrop-blur-md p-7 md:p-10 flex flex-col gap-5 transition-colors duration-500 hover:bg-[#0D0A06]/85">
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-3">
      <span className="inline-flex items-center justify-center h-9 w-9 rounded-full border border-[rgba(201,168,106,0.30)] text-[#FFB454]">
        <Icon size={14} strokeWidth={1.5} />
      </span>
      <span className="font-mono eyebrow-luxe text-[10px] uppercase tracking-[0.26em] text-[#8C8270]">
        Kicker label
      </span>
    </div>
    <ArrowUpRight size={14} strokeWidth={1.5} className="text-[#5A5345] group-hover:text-[#FFB454] group-hover:rotate-45 transition-all duration-500" />
  </div>
  <h3 className="font-zodiak title-luxe text-[24px] md:text-[30px] leading-[1.1] tracking-tight text-[#F1EADD]">
    Card title.
  </h3>
  <p className="text-[15px] leading-[1.6] text-[#A19684]">
    Card body copy.
  </p>
</motion.div>
```

### 8.3 Primary CTA

```jsx
<a data-testid="primary-cta" className="inline-flex items-center gap-2 rounded-full bg-[#FFB454] hover:bg-[#FFC777] text-[#050402] font-mono text-[12px] uppercase tracking-[0.22em] px-6 py-3 transition-colors duration-500">
  <Calendar size={14} strokeWidth={1.5} />
  Book a 30-minute briefing
  <ArrowUpRight size={14} strokeWidth={1.5} />
</a>
```

---

## 9 · Accessibility & test contracts

- Every interactive or content-bearing element gets a `data-testid` in `kebab-case`, named for its **function** not its style.
  - ✅ `hero-cta-button`, `chaos-stage-2-quote`, `final-pitch`
  - ❌ `gold-button`, `big-text-1`
- Contrast: warm cream `#F1EADD` on `#050402` = ~13.8:1 (AAA). Body `#C2B9A6` on `#050402` = ~9.4:1 (AAA). Eyebrow `#8C8270` on `#050402` = ~5.1:1 (AA Large only — use sparingly for small caps with the `.eyebrow-luxe` halo for protection).
- Every animation respects `prefers-reduced-motion`.
- Headlines never go below `52px` on mobile (visual + readability anchor).

---

## 10 · Section index (current build)

```
Header  →  Hero (SolarChaos)  →  ChaosToOrder (5 stages)
        →  MemoryLayers       →  Profiles
        →  SelfEvolution      →  WorkflowTransform
        →  ComplianceGrid     →  SixMonthVision
        →  FinalCTA (+ footer)
```

Each major section is paired with a unique WebGL backdrop in
`SectionVisuals.jsx`. When adding a new section, register both a new
`<section>` and (optionally) a new builder in the `BUILDERS` map.

---

## 11 · Performance contract

- **60fps** target on a 2020-era mobile (iPhone 12 baseline).
- Any new WebGL scene must:
  - Wrap its RAF loop in an `IntersectionObserver` so it pauses off-screen.
  - Respect `document.hidden` (`visibilitychange` listener).
  - Cap `setPixelRatio` at `2`.
  - Dispose all geometries / materials / textures in the React effect cleanup.
- Below-the-fold components are lazy-loaded via `React.lazy + Suspense` (see `Landing.jsx`).
- No image > 200KB without an explicit reason in code review.

---

## 12 · Forbidden patterns (quick reference)

| Don't | Do |
|---|---|
| `text-white` on headlines | `text-[#F1EADD]` |
| `text-zinc-*` | `text-[#A19684]` or `text-[#8C8270]` |
| `rounded-[2px]` / sharp corners | `rounded-2xl` |
| `font-display` (legacy alias) | `.font-zodiak .font-headline` |
| Drop-shadow on cards | Rely on obsidian + grain + blur |
| `transition-all` | `transition-colors duration-500` |
| Purple / teal / cyan anywhere | Gold (`#C9A86A` / `#FFB454`) |
| Filled lucide icons | Outline only, strokeWidth 1.5 |
| Inline `style={{ textShadow: ... }}` on titles | Use `.hero-headline-luxe`, `.title-luxe`, `.eyebrow-luxe` |
| `position: absolute` for layering text over visuals | Use the section's WebGL backdrop + scrim pattern from `Hero.jsx` |

---

## 13 · Adding a new section — checklist

1. **Copy-paste** the section header pattern from §8.1.
2. Choose your card layout — single hero card or `gap-px` bordered grid (§8.2 + §4).
3. Wrap the section in `<section className="relative py-32 md:py-40">`.
4. If the section needs a custom WebGL background, register a builder in `SectionVisuals.jsx` and reference it with `data-visual="<name>"` on the section.
5. Verify on 390×844 (iPhone 12) and 1920×1080 — both at full ignition (~10s) and at first paint.
6. Add `data-testid` to every interactive + every content-bearing element.
7. Lazy-load via `React.lazy` in `Landing.jsx` if below-the-fold.

---

## 14 · File map (where the system lives)

```
/app/frontend/src/
├── index.css              ← CSS variables, .font-*, .*-luxe, grain, scanlines, cursor
├── tailwind.config.js     ← only colors used by shadcn UI primitives
├── pages/
│   └── Landing.jsx        ← section assembly + lazy/suspense
├── components/
│   ├── Header.jsx         ← scroll-shrink + reveal-on-scroll-up
│   ├── Hero.jsx           ← H1 + scrims + plasma backdrop slot
│   ├── SolarChaos.jsx     ← Three.js hero scene (particle → plasma)
│   ├── SectionVisuals.jsx ← global multi-viewport WebGL manager
│   ├── ChaosToOrder.jsx   ← 5-stage scrollytelling
│   ├── MemoryLayers.jsx   ── tiered memory cards + sample query
│   ├── Profiles.jsx       ← profile rail + Soul.md detail
│   ├── SelfEvolution.jsx  ← evolution grid + see-the-loop CTA
│   ├── WorkflowTransform.jsx
│   ├── ComplianceGrid.jsx ── 6-card governance grid
│   ├── SixMonthVision.jsx ── today-vs-Q+2 table
│   └── FinalCTA.jsx       ── pitch + footer
└── assets/
    └── inferens-mark.svg  ← brand logo mark
```

---

## 15 · Maintenance

When updating this document:

- Bump the date in `/app/memory/PRD.md`.
- Cross-reference any new class in `index.css` here.
- Never delete a section — strike it through and link to the replacement.
- If you introduce a new colour, **add it to §1 first**, then use it.

> *"Luxury is not about adding more. It is about removing everything that is not essential, and chiseling what remains."*
