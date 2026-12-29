# Crumble Pakistan — Salted Caramel Brownie Cookie (Unofficial Concept Redesign)

![Crumble Salted Caramel Brownie Cookie Showcase Preview](./preview/crumble-showcase-loop.gif)

An interactive, scroll-scrubbed **WebGL chroma-key cinema experience** built as an **Unofficial Concept Redesign & Portfolio Showcase** for Crumble Pakistan's Monthly Drop: **Salted Caramel Brownie Cookie** (`Box of 4: Rs. 1,950 PKR` · `Box of 8: Rs. 3,750 PKR`).

> **Want to recreate this exact landing page with AI or adapt it for your own brand?**
> Open **[COPY_PROMPT.md](./COPY_PROMPT.md)** — it contains the complete, self-contained build prompt (layout, color tokens, typography, spring math, WebGL chroma-key shader, interactive drawer, and Google Flow video/image generation prompts).

---

## Highlights & Engineering Craft

- **Zero-Bloat Stack**: React 19, TypeScript (strict), Vite 6, Tailwind CSS v4, `motion/react` (`<LazyMotion features={domAnimation} strict>`), and `lucide-react` — **no Three.js, no GSAP, no Lenis**.
- **Custom Raw WebGL2/WebGL1 Chroma-Key Video Engine (`src/webgl/`)**:
  - Pre-decodes a single 8-second chroma-green continuous-take cookie video into a GPU-ready `ImageBitmap` cache (`92` frames desktop / `56` frames mobile) with instant Frame-0 poster render on first paint.
  - Custom GLSL YCbCr + green-dominance fragment shader with dark-fudge crevice guard, warm-preserving green spill suppression, synthesized soft contact shadow under the basalt disk, feathered corner garbage-mattes, and top-edge caramel ribbon fade.
- **Analytical Critically Damped Scroll Spring (`src/motion/scrollSpring.ts`)**:
  - Pure TypeScript `rAF` spring (`OM = 7.0 rad/s`, `±48 u/s` velocity clamp) paired with a 12-knot Fritsch-Carlson monotone cubic Hermite spline mapping virtual scroll units `0..127` smoothly across 4 chapters.
- **4 Full-Screen Sliding Chapters**:
  1. **Arrival (`#FAF4EA` Warm Cream)** — Monumental behind-cookie cobalt `CRUMBLE.` display wordmark, whisper CSS oven steam, telemetry, and `Order Box` CTA.
  2. **Molten Center (Split `#FAF4EA` / `#000096` Crumble Cobalt)** — Vertical 50/50 split on desktop (`>= 1024px`) and clean horizontal Top Cream / Bottom Cobalt split on mobile & portrait tablet (`< 1024px`), per-letter blur-to-sharp reveal, and live `Box of 4 / Box of 8` + `Gift Slip` toggles.
  3. **What Goes Inside (`#26130C` Dark Fudge Cocoa)** — Pouring golden salted caramel ribbon with 6 animated SVG dashed leader-line callouts on desktop and a zero-overlap tap-chip grid + gliding `#FFB74A` focal pin on `< 1024px`.
  4. **Finish & Crave (`#00006B` Deep Royal Cobalt)** — Sparkling flaky sea salt finale, dual dynamic CTAs, and transparent portfolio disclosure.
- **4-Tab Interactive Slide-Over Drawer (`src/components/drawer/`)**:
  - **Box Builder** (4/8-slot medallion tray, smart `8 → 4` trim, parchment Gift Slip stamp, simulated Concept Order Preview)
  - **Menu & Assortments** (10 Crumble flavors + 3 curated assortments)
  - **Our Story & Outlets** (GIKI → Chaklala Scheme 3 → Arena Mall Gulberg Greens)
  - **Shipping, Care & Allergens** (7 Pakistani cities, 10-day airtight / `<60s` microwave accordions, permanent AAA Allergen Notice)
- **Accessibility & Reduced Motion**: Full keyboard support (`Escape`, focus trap, roving tabs), WCAG AA/AAA polarity-adaptive chrome, and a dedicated vertical stacked `ReducedMotionStage` fallback for `prefers-reduced-motion: reduce`.

---

## Quick Start (Clone & Run Locally)

```bash
git clone https://github.com/<your-username>/crumble-salted-caramel-showcase.git
cd crumble-salted-caramel-showcase
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

---

## Project Structure

```text
├── COPY_PROMPT.md          # Complete single-file AI recreation & rebranding prompt
├── preview/
│   └── crumble-showcase-loop.gif
├── public/media/           # Local optimized Google Flow video & studio stills
└── src/
    ├── webgl/              # ChromaKeyStage.ts (GLSL shader) & FrameCache.ts
    ├── motion/             # scrollSpring.ts (OM=7 spring + Hermite spline) & presets.ts
    ├── components/
    │   ├── stage/          # ScrollStage, Chapter3Anatomy, SplitBlurHeadline, ReducedMotionStage
    │   ├── layout/         # AdaptiveTopNav, ChapterProgressDashes
    │   ├── drawer/         # SlideOverDrawer + BoxBuilder, Menu, Story, Shipping tabs
    │   └── ui/             # CrumbleWordmark SVG, PillButton, Toggles, Toast
    ├── context/BoxContext.tsx
    └── data/catalog.ts
```

---

## Disclaimer

This is an **Unofficial Concept Redesign & Portfolio Showcase** created by **Vibe Coding Studio** for educational and creative-development demonstration purposes. It is not affiliated with, endorsed by, or commissioned by Crumble Pakistan. All code and visual media in this repository were newly engineered and generated from scratch.
