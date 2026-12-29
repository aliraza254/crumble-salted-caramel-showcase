# COPY PROMPT — Crumble Pakistan: Salted Caramel Brownie Cookie (WebGL Scroll Story)

> **How to use this prompt**: Copy everything inside the fenced prompt block below and paste it into Antigravity, Claude, Cursor, Lovable, or Google AI Studio to recreate this exact 4-chapter WebGL chroma-key scroll landing page + interactive 4-tab Box Builder drawer.
>
> **Assets note**: If you cloned this repository, all 4 media files already exist under `public/media/`. If you are pasting this prompt into a blank workspace, either copy the 4 files from `public/media/` into your new project's `public/media/` folder, host them on a CORS-enabled URL, or regenerate fresh visuals for your own brand using the included Google Flow prompts in Section 10.

```markdown
Build a complete, production-grade React 19 + TypeScript (strict) + Vite 6 + Tailwind CSS v4 interactive scroll-story showcase website: **"Crumble Pakistan — Salted Caramel Brownie Cookie (Unofficial Concept Redesign)"**.

Keep runtime dependencies strictly lean: `react`, `react-dom`, `motion` (`motion/react-m` wrapped in `<LazyMotion features={domAnimation} strict>`), and `lucide-react`. Do NOT install Three.js, GSAP, or Lenis.

---

## 1. Visual Identity & Design Tokens ("Cobalt Kitchen Cinema")

Load Google Fonts in `index.html`:
- Display / UI Sans: `Poppins` (weights 400, 500, 600, 700, 800)
- Editorial Serif: `Instrument Serif` (regular 400 + italic 400, `font-synthesis: none`)
- Micro-Telemetry Mono: `JetBrains Mono` (weights 400, 500, `font-variant-numeric: tabular-nums`)

Exact Semantic Color Tokens (`src/styles/tokens.css`):
- Warm Studio Cream (Ch 1 & Ch 2 Left): `#FAF4EA`
- Bakery Box White (Drawer surfaces): `#FFFFFF`
- Crumble Cobalt Blue (Primary brand & Ch 2 Right): `#000096`
- Cobalt Ink (Primary dark ink on cream): `#010197`
- Deep Royal Cobalt (Ch 4 Finale backdrop): `#00006B`
- Dark Fudge Cocoa (Ch 3 Anatomy backdrop): `#26130C`
- Molten Golden Caramel (Primary warm accent): `#D98B2B`
- Liquid Amber Gold (Highlights, SVG pins, Ch 4 CTA): `#FFB74A`
- Burnt Caramel Ink (AA-safe 5.0:1 warm ink on cream): `#9A5A0E`
- Flaky Sea Salt White (Light ink on dark chapters): `#FBF8F3`
- Crumble Powder Sky (Drawer Our Story backdrop): `#E3F0FF`
- Allergen Warning Surface / Ink: `#FFF4E5` / `#7A3409`

Include an original `currentColor` inline SVG lowercase wordmark `crumble` (`viewBox="0 0 156 36"`) where the letter `"u"` is styled as a bitten chocolate-chip cookie silhouette with unique `useId()` SVG `<mask>`.

---

## 2. Local Media Assets (`public/media/`)

Use these 4 local files (zero external hotlinks):
1. `public/media/img-01-hero-poster.jpg` (`1600×900`, `16:9` Frame-0 poster of the whole dark brownie cookie on a thin charcoal basalt disk against flat neon green `rgb(20, 233, 30)`). Preload with `<link rel="preload" as="image" href="/media/img-01-hero-poster.jpg" fetchpriority="high" />`.
2. `public/media/vid-01-cookie-hero.mp4` (`1280×720`, `~8.0s`, single continuous locked-camera take on flat neon green):
   - `0.00s → 1.15s`: Intact chunky crinkly dark brownie cookie on matte charcoal disk
   - `1.15s → 2.75s`: Cookie cracks cleanly into two fudgy halves stretching glossy golden caramel (peak hold `~2.52s`)
   - `2.75s → 5.45s`: Mirror-gloss golden salted caramel ribbon pours down into the parted center (peak hold `~4.65s`)
   - `5.45s → 7.75s`: Crisp white flaky sea salt crystals rain gently onto the caramel glaze and settle into a hero beauty finish (`~7.52s`)
3. `public/media/img-02-box-flatlay.jpg` (`1600×900`, `16:9` open royal-cobalt Box of 4 overhead flatlay — Drawer Box Builder header).
4. `public/media/img-03-bakery-stack.jpg` (`1600×1200`, `4:3` stacked Salted Caramel Brownie Cookies against powder-sky backdrop — Drawer Our Story hero).

---

## 3. Fixed Viewport Stage, Critically Damped Scroll Spring & Hermite Spline

Implement a `position: fixed; inset: 0` viewport stage layered over a tall scrollable `.scroll-spacer` (`maxScroll = 5200px` desktop, `4200px` mobile):
- Map `window.scrollY / maxScroll` cleanly to virtual scroll units `u ∈ [0, 127]`.
- Drive `currentU` toward `targetU` inside a single imperative `requestAnimationFrame` loop (mutating DOM refs directly — zero React re-renders per scroll frame!) using an analytical critically damped spring:
  - `SPRING_OM = 7.0 rad/s`, `SPRING_MAX_VEL = 48.0 u/s`, `dt` clamped `[0.001, 0.05]s`.
  - Auto-pause `rAF` when settled (`|u - targetU| < 0.004 && |v| < 0.02`).
- Chapter wipe ranges (`smoothstep`):
  - `e1` (Ch 1 → Ch 2): `u ∈ [24, 38]`
  - `e2` (Ch 2 → Ch 3): `u ∈ [58, 70]`
  - `e3` (Ch 3 → Ch 4): `u ∈ [92, 104]`
- Chapter jump anchors: Ch 1 = `0`, Ch 2 = `48`, Ch 3 = `81`, Ch 4 = `122`.
- Map `u` to normalized video time via a 12-knot Fritsch-Carlson monotone cubic Hermite spline:
  `[0,0.0], [14,0.62], [24,1.15], [36,1.88], [48,2.52], [58,2.75], [70,3.68], [81,4.65], [92,5.45], [108,6.45], [122,7.52], [127,7.75]` divided by `7.75`.

---

## 4. Custom WebGL2/WebGL1 Chroma-Key Stage & Progressive `ImageBitmap` Frame Cache

1. **Progressive `VideoFrameCache` (`src/webgl/FrameCache.ts`)**:
   - Immediately loads `img-01-hero-poster.jpg` and uploads it through the WebGL chroma-key shader on Frame 0 (zero blank screen or green flash).
   - Sequentially seeks a hidden muted `<video preload="auto" playsInline>` across `0.0s..7.75s` and extracts memory-capped `ImageBitmap`s (`92` frames @ `1120×630` desktop, `56` frames @ `768×432` mobile) so scroll scrubbing runs at silky 60fps with zero decoder stalls. Dispose bitmaps cleanly on unmount.
2. **Custom GLSL Chroma-Key Fragment Shader (`src/webgl/ChromaKeyStage.ts`)**:
   - Target green RGB `(0.078, 0.914, 0.118)` using YCbCr chromatic distance + green-dominance keying (`similarity ~0.295`, tight smooth edge ramp).
   - Protect dark chocolate crevices from accidental transparency while aggressively despilling green reflections on dark cocoa edges (preserving snow-white flaky sea salt highlights).
   - Convert darkened green floor pixels directly beneath the basalt disk rim into a soft, natural neutral contact shadow (`rgba(16, 8, 4, softAlpha)`).
   - Apply a gentle top-edge vertical alpha feather (`smoothstep(0.0, 0.072, vUv.y)`) so the pouring caramel stream in Chapter 3 emerges seamlessly beneath the top headline with no hard rectangular cutoff.
   - Apply feathered corner garbage-mattes in the far top-left (`u < 0.27, v < 0.32`) and far top-right (`u > 0.77, v < 0.22`) corners so any AI video corner artifacts vanish cleanly without touching the cookie, pour stream, or sea salt.
   - Handle `webglcontextlost` with an automatic 2D Canvas CPU chroma-key fallback (`ChromaKeyedStaticCookie`) so raw neon green is never visible.

---

## 5. Strict Z-Index Stack & 4 Full-Screen Sliding Chapters

Z-index planes:
- `z-0`: Chapter backdrop curtains (`#b1`, `#b2`, `#b3`, `#b4`) sliding vertically via `translate3d(0, (1 - edge) * 100%, 0)`.
- `z-10`: Monumental behind-the-cookie `"CRUMBLE."` display wordmark (`Poppins 800`, `#000096`, uppercase, tight tracking) centered behind the cookie in Ch 1.
- `z-20`: Fixed `<canvas>` WebGL chroma-keyed cookie stage.
- `z-25`: Ambient CSS/SVG whisper oven steam wisps (Ch 1) and subtle twinkling sea-salt micro-glints (Ch 4).
- `z-30`: Chapter foreground typography, interactive controls, and SVG leader lines (`inert` when off-chapter for clean keyboard focus).
- `z-40`: Persistent `AdaptiveTopNav` & `ChapterProgressDashes`.
- `z-60`: 4-Tab `SlideOverDrawer` + scrim (`z-55`).
- `z-70`: Floating polite `StatusToast` anchored cleanly near bottom (`bottom-20`, never overlapping top wordmark).

### Chapter 1 — Arrival (`#FAF4EA` Warm Cream)
- Giant cobalt `CRUMBLE.` behind the whole cookie; subtle rising CSS oven steam above the cookie.
- Eyebrow: `MONTHLY DROP · 5.0★ (3 REVIEWS) · BAKED FRESH`
- Headline: `Salted Caramel` / *`Brownie Cookie`* (`Instrument Serif` + Italic)
- Bottom telemetry (`JetBrains Mono`): `RS. 1,950 · BOX OF 4 · 10 DAYS AIRTIGHT · <60S MICROWAVE`
- Primary cobalt pill CTA: `Order Box →` (opens Drawer to Box Builder) + secondary subtle trigger `Break it open ↓` (jumps to Ch 2).

### Chapter 2 — Molten Center (Split `#FAF4EA` Cream / `#000096` Crumble Cobalt)
- **Desktop (`>= 1024px`)**: Iconic vertical 50/50 split down center frame behind the cracking molten cookie.
- **Tablet & Mobile (`< 1024px`)**: Clean horizontal Top Cream (`46%`) / Bottom Cobalt (`54%`) split so typography and controls never overlap the cookie.
- Scroll-scrubbed per-letter blur-to-sharp typing reveal (`blur((1 - p) * 8px)`, per-word on mobile) on `"Molten Center"` (left/top) and `"Slow-Simmered"` (right/bottom).
- Live interactive controls synced via `BoxContext`:
  - `PackSizeToggle`: `Box of 4 (Rs. 1,950)` | `Box of 8 (Rs. 3,750)`
  - `GiftSlipToggle`: `Gift Slip — remove prices from slip`
  - Gold CTA: `Customize Box — Rs. 1,950 →` (dynamically reflects Rs. 3,750 when Box of 8 selected).

### Chapter 3 — What Goes Inside (`#26130C` Dark Fudge Cocoa)
- Centered header: `03 / INGREDIENT ANATOMY` + `What Goes` *`Inside`*
- 6 anatomy callouts:
  1. `01 Crinkly Brownie Crust` — Paper-thin crackled dark cocoa shell baked to a crisp edge
  2. `02 Melted Chocolate Chunks` — Generous semi-sweet dark pockets folded throughout
  3. `03 Dense Fudgy Core` — Slow-baked dark brownie crumb with rich chocolate pull
  4. `04 Molten Salted Caramel` — Slow-simmered mirror-gloss amber ribbon pooling warm inside
  5. `05 Flaky Sea Salt Crystals` — Crisp white mineral flakes balancing rich fudge sweetness
  6. `06 Warm Bakery Finish` — 10 days airtight freshness · microwave < 1 min until gooey
- **Desktop (`>= 1024px`)**: 3 left + 3 right frosted-glass interactive buttons connected to the pouring cookie via animated `pathLength="100"` `stroke-dashoffset` dashed SVG polylines (`vectorEffect="non-scaling-stroke"`) and glowing `#FFB74A` dots, with hover/click cross-highlighting (`aria-pressed`).
- **Tablet & Mobile (`< 1024px`)**: Unobstructed cookie + single gliding `#FFB74A` focal pin above a zero-overlap frosted tap chip grid (`3×2` on `640–1023px` tablet, `2×3` on `< 640px` mobile) with full readable text and zero ellipsis truncation.

### Chapter 4 — Finish & Crave (`#00006B` Deep Royal Cobalt)
- Centered header: `04 / MONTHLY DROP FINALE` + `Finish &` *`Crave`*
- Subtle CSS sea-salt glints + 2 frosted glass proof cards (`Flaky Sea Salt Crystals · 5.0★ Rated Monthly Drop` and `10 Days · <60s Reheat · 7-City Nationwide Pakistan Courier`).
- Dual CTAs: Golden `Build Your Box — Rs. 1,950 →` (live price) + outlined `Explore Menu & Story`.
- Transparent portfolio disclosure clearly elevated above the bottom progress dashes (zero tooltip overlap):
  `UNOFFICIAL CONCEPT REDESIGN · PORTFOLIO SHOWCASE FOR CRUMBLE PAKISTAN · NOT AFFILIATED WITH CRUMBLE PAKISTAN`

---

## 6. Adaptive Top & Bottom Chrome

- **Top Nav (`AdaptiveTopNav`)**: Original `crumble` SVG wordmark + `MONTHLY DROP` label on left; `Menu`, `Our Story`, `Shipping` links + live `Box (N/4|8)` pill + circular `≡` drawer toggle on right. Automatically adapts light/dark ink polarity per chapter — including independent left-dark / right-light split polarity across Chapter 2 on desktop (`>= 1024px`).
- **Bottom Progress (`ChapterProgressDashes`)**: Left chapter counter (`01 / 04 · ARRIVAL`), centered 4 interactive jump dashes with hover tooltips (wrapped in a frosted cobalt Split-Seam Micro-Capsule over Chapter 2's desktop vertical seam), and right `SCROLL ↓` / `TOP ↑` action.

---

## 7. 4-Tab Interactive Slide-Over Drawer (`SlideOverDrawer`)

Spring slide-in via `<LazyMotion features={domAnimation}>`: `540px` right sheet on desktop, `480px` on tablet, `94dvh` bottom sheet on mobile. Scrollbar-compensated body scroll lock preserving exact `window.scrollY` & frozen WebGL frame. Supports `Escape`, backdrop click, focus trap, focus return to trigger, URL `?tab=` sync, and a persistent footer disclosure (`Unofficial Concept Redesign — Portfolio Showcase`).

1. **Tab 1 — Box Builder**: Features `img-02-box-flatlay.jpg`, `Box of 4 (Rs. 1,950)` / `Box of 8 (Rs. 3,750)` switcher (smart `8 → 4` trim with polite toast), visual 4-column cookie slot medallion tray (clean 2-line wrap on 390px mobile), quick-add & remove, Gift Slip checkbox (*"If checked, all prices will be removed from the paying slip"*), and `Preview Concept Order` button opening a simulated confirmation preview (explicitly marked portfolio demo — no real checkout).
2. **Tab 2 — Menu & Assortments**: All 10 Crumble flavors (`Salted Caramel Brownie [Monthly Drop]`, `Classic Chocolate Chip [Best Seller]`, `S'Mores Cookies`, `Kunafa Chocolate`, `Lotus Lava`, `Chocolate Hazelnut Filled`, `Double Chocolate`, `Chocolate Chip Walnut`, `Midnight Cookies & Cream`, `Peanut Butter` — all `Rs. 1,950` Box of 4) + 3 curated assortments (`The Royal Assortment`, `Chocolate Lovers' Assortment`, `Signature Assortment`) with live `+ Add` & `Load Assortment` buttons.
3. **Tab 3 — Our Story & Outlets**: Set on Powder Sky (`#E3F0FF`) with `img-03-bakery-stack.jpg`, telling Crumble's journey from GIKI dorm rooms → Chaklala Scheme 3, Rawalpindi → Arena Mall, Gulberg Greens, Islamabad (`Mon–Sun · 12:00 PM – 11:30 PM`, `info@crumblepakistan.com`) + 4-step fulfillment strip.
4. **Tab 4 — Shipping & Care** (shortens cleanly to `"Shipping"` below `480px`): 7 Pakistani cities (`Rawalpindi, Islamabad, Karachi, Lahore, Multan, Faisalabad, Peshawar`), expandable accordions for Dispatch (`3–7 working days`, next-day card dispatch, `crumblelocal.com` local option), Storage & Reheat (`10 days` airtight jar, microwave `< 1 minute` until gooey), and Gift Packing, plus a **permanent warm-amber Allergen Notice** (`dairy, soy, eggs, wheat, walnuts, peanuts, and hazelnuts — shared equipment`).

---

## 8. `prefers-reduced-motion: reduce` Support

Detect `prefers-reduced-motion: reduce` via `useReducedMotion` hook and render `ReducedMotionStage`: a clean, zero-scroll-hijacking vertical 4-section editorial layout displaying the chroma-keyed Frame-0 cookie visual, full typography, static anatomy cards, and 100% functional Box Builder & Drawer controls.

---

## 9. Quality Acceptance Criteria

- `npx tsc --noEmit` exits `0` (strict mode) and `npm run build` exits `0`.
- Zero horizontal overflow (`scrollWidth <= innerWidth`) across `1440×900`, `768×1024`, and `390×844`.
- Zero console errors, zero failed network requests (`>= 400`), zero external hotlinks.

---

## 10. Optional: Rebranding & Regenerating Assets in Google Flow

To adapt this exact experience for any new brand/product, replace the brand palette + copy above and generate fresh visuals in Google Flow (`https://flow.google.com/`):
1. **Anchor Still (`16:9` Image — Start Frame)**: *"Commercial studio macro photograph of [YOUR HERO SUBJECT] centered on a completely flat, shadowless, evenly lit pure vivid green chroma-key screen, resting on a thin matte dark charcoal disk occupying the central 42% of the frame with generous clean green margins on all sides. Locked-off 100mm macro lens, warm studio softbox key light, matte black negative-fill flags preventing green spill, razor-sharp edges, crystal-clear dry air with no smoke, no haze, no embedded text, no logos, and no watermarks."*
2. **Hero Scrub Video (`16:9` Veo Frames-to-Video using Anchor Still as Start Frame)**: *"Continuous single-take commercial macro video on a completely locked-off static tripod 100mm lens against the exact same flat shadowless vivid green chroma-key screen, zero camera movement, zero cuts, zero background drift: [DESCRIBE YOUR 4 CONTINUOUS TRANSFORMATION BEATS]. Warm studio lighting with matte black flags preventing green spill, crisp edges, zero smoke/haze, no hands, no embedded text, no logos, and no watermarks."* (Tip: avoid literal hex codes or Kelvin numbers in Veo prompts so it never renders corner labels.)
```
