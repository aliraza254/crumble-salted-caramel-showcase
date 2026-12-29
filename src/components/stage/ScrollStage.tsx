import { useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Flame, Sparkles, Star } from 'lucide-react';
import { useBox } from '../../context/BoxContext';
import { ANATOMY_ITEMS, CHAPTER_META, formatPkr, MEDIA_ASSETS } from '../../data/catalog';
import {
  clamp01,
  computeChromeBandState,
  easeOutCubic,
  getEdgeProgress,
  mapScrollUToVideoProgress,
  smoothstep,
  stepCriticalSpring,
  TOTAL_UNITS,
} from '../../motion/scrollSpring';
import type { ChapterIndex, ChromeBandState } from '../../types/crumble';
import type { ViewportMetrics } from '../../hooks/useViewportTier';
import { ChromaKeyStage } from '../../webgl/ChromaKeyStage';
import { VideoFrameCache } from '../../webgl/FrameCache';
import { ChromaKeyedStaticCookie } from '../ui/ChromaKeyedStaticCookie';
import { GiftSlipToggle } from '../ui/GiftSlipToggle';
import { PackSizeToggle } from '../ui/PackSizeToggle';
import { PillButton } from '../ui/PillButton';
import { Chapter3Anatomy } from './Chapter3Anatomy';
import { OvenSteamWisps } from './OvenSteamWisps';
import { SeaSaltShimmer } from './SeaSaltShimmer';
import { applySplitBlurProgress, SplitBlurHeadline } from './SplitBlurHeadline';

export interface ScrollStageHandle {
  jumpToChapter: (chapter: ChapterIndex) => void;
}

export interface ScrollStageProps {
  viewport: ViewportMetrics;
  onChromeChange: (state: ChromeBandState) => void;
  stageRef?: React.Ref<ScrollStageHandle>;
}

const CH2_LEFT_SEGMENTS = [
  { text: 'Molten ' },
  { text: 'Center', italic: true },
];

const CH2_RIGHT_SEGMENTS = [{ text: 'Slow-Simmered', italic: true }];

function chromeStatesEqual(a: ChromeBandState, b: ChromeBandState): boolean {
  return (
    a.activeChapter === b.activeChapter &&
    a.topLeftPolarity === b.topLeftPolarity &&
    a.topRightPolarity === b.topRightPolarity &&
    a.bottomPolarity === b.bottomPolarity &&
    a.useBottomSplitCapsule === b.useBottomSplitCapsule &&
    a.isCh4Finale === b.isCh4Finale
  );
}

export function ScrollStage({ viewport, onChromeChange, stageRef }: ScrollStageProps) {
  const {
    packSize,
    isGiftSlip,
    pricePkr,
    isDrawerOpen,
    setPackSize,
    toggleGiftSlip,
    openDrawer,
  } = useBox();

  const [webglFailed, setWebglFailed] = useState(false);
  const [activeChapter, setActiveChapter] = useState<ChapterIndex>(1);

  const isDesktopRef = useRef(viewport.isDesktop);
  const isMobileRef = useRef(viewport.isMobile);
  const isTabletRef = useRef(viewport.isTablet);
  const viewportRef = useRef(viewport);
  const isDrawerOpenRef = useRef(isDrawerOpen);

  useEffect(() => {
    isDesktopRef.current = viewport.isDesktop;
    isMobileRef.current = viewport.isMobile;
    isTabletRef.current = viewport.isTablet;
    viewportRef.current = viewport;
  }, [viewport]);

  useEffect(() => {
    isDrawerOpenRef.current = isDrawerOpen;
  }, [isDrawerOpen]);

  // DOM Refs mutated imperatively inside single rAF loop (zero React re-renders per scroll frame!)
  const spacerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Plane 0: Sliding chapter backdrops (#b1-#b4)
  const bg2Ref = useRef<HTMLDivElement | null>(null);
  const bg3Ref = useRef<HTMLDivElement | null>(null);
  const bg4Ref = useRef<HTMLDivElement | null>(null);

  // Plane 1: Giant behind-cookie "CRUMBLE." wordmark
  const megaWordmarkRef = useRef<HTMLDivElement | null>(null);

  // Plane 2.5: Atmospheric layers
  const steamRef = useRef<HTMLDivElement | null>(null);
  const shimmerRef = useRef<HTMLDivElement | null>(null);

  // Plane 3: Chapter 1 foreground (#c1)
  const ch1FgRef = useRef<HTMLDivElement | null>(null);

  // Plane 3: Chapter 2 foreground (#c2) + Split-blur headline token refs
  const ch2WrapRef = useRef<HTMLDivElement | null>(null);
  const ch2LeftMetaRef = useRef<HTMLDivElement | null>(null);
  const ch2RightControlsRef = useRef<HTMLDivElement | null>(null);
  const ch2LeftTokensRef = useRef<Array<HTMLSpanElement | null>>([]);
  const ch2RightTokensRef = useRef<Array<HTMLSpanElement | null>>([]);

  // Plane 3: Chapter 3 foreground (#c3) + SVG lines + dots + cards + mobile grid
  const ch3WrapRef = useRef<HTMLDivElement | null>(null);
  const ch3HeaderRef = useRef<HTMLDivElement | null>(null);
  const ch3SvgLinesRef = useRef<Array<SVGPolylineElement | null>>([]);
  const ch3DotsRef = useRef<Array<HTMLDivElement | null>>([]);
  const ch3CardsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const ch3MobileGridRef = useRef<HTMLDivElement | null>(null);
  const ch3MobilePinRef = useRef<HTMLDivElement | null>(null);

  // Plane 3: Chapter 4 foreground (#c4)
  const ch4WrapRef = useRef<HTMLDivElement | null>(null);
  const ch4HeaderRef = useRef<HTMLDivElement | null>(null);
  const ch4LeftCardRef = useRef<HTMLDivElement | null>(null);
  const ch4RightCardRef = useRef<HTMLDivElement | null>(null);
  const ch4MobileCardsRef = useRef<HTMLDivElement | null>(null);
  const ch4CtasRef = useRef<HTMLDivElement | null>(null);
  const ch4DisclosureRef = useRef<HTMLParagraphElement | null>(null);

  // Engine internal mutable state
  const currentURef = useRef(0);
  const targetURef = useRef(0);
  const velocityRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const lastFrameKeyRef = useRef<string>('');
  const lastRenderSigRef = useRef<string>('');
  const chromeRef = useRef<ChromeBandState>(
    computeChromeBandState(0, viewport.height, viewport.isDesktop)
  );
  const webglStageRef = useRef<ChromaKeyStage | null>(null);
  const frameCacheRef = useRef<VideoFrameCache | null>(null);

  const readScrollTargetU = useCallback((): number => {
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    return clamp01(window.scrollY / maxScroll) * TOTAL_UNITS;
  }, []);

  const applyFrameAtU = useCallback(
    (u: number, forceWebglRedraw = false) => {
      const mobile = isMobileRef.current;
      const tablet = isTabletRef.current;
      const desktop = isDesktopRef.current;
      const vh = viewportRef.current.height;
      const { e1, e2, e3 } = getEdgeProgress(u);

      // 1. Plane 0: Sliding chapter backdrop sheets (#b2, #b3, #b4)
      if (bg2Ref.current) {
        const y2 = (1 - e1) * 100;
        bg2Ref.current.style.transform = `translate3d(0, ${y2.toFixed(3)}%, 0)`;
        bg2Ref.current.style.visibility = e1 <= 0.001 ? 'hidden' : 'visible';
      }
      if (bg3Ref.current) {
        const y3 = (1 - e2) * 100;
        bg3Ref.current.style.transform = `translate3d(0, ${y3.toFixed(3)}%, 0)`;
        bg3Ref.current.style.visibility = e2 <= 0.001 ? 'hidden' : 'visible';
      }
      if (bg4Ref.current) {
        const y4 = (1 - e3) * 100;
        bg4Ref.current.style.transform = `translate3d(0, ${y4.toFixed(3)}%, 0)`;
        bg4Ref.current.style.visibility = e3 <= 0.001 ? 'hidden' : 'visible';
      }

      // 2. Plane 1: Behind-cookie giant "CRUMBLE." wordmark parallax exit (u: 16..36)
      if (megaWordmarkRef.current) {
        const pExit = clamp01((u - 16) / 20);
        const shiftVh = pExit * (mobile ? -10 : -18);
        const opacity = 1 - pExit;
        if (u > 1.5) {
          // Clear CSS mount animation cleanly so scroll owns transform
          megaWordmarkRef.current.classList.remove('anim-mega-mount');
          megaWordmarkRef.current.style.transform = `translate3d(0, calc(-50% + ${shiftVh.toFixed(2)}vh), 0)`;
          megaWordmarkRef.current.style.opacity = opacity.toFixed(3);
        } else {
          megaWordmarkRef.current.style.opacity = '1';
          megaWordmarkRef.current.style.transform = 'translate3d(0, -50%, 0)';
        }
        megaWordmarkRef.current.style.visibility = opacity <= 0.01 ? 'hidden' : 'visible';
      }

      // 3. Plane 2: WebGL Chroma-Key Scrubbed Video Canvas
      const stage = webglStageRef.current;
      const cache = frameCacheRef.current;
      if (stage && stage.isReady() && cache) {
        const videoProgress = mapScrollUToVideoProgress(u);
        const frame = cache.getFrameForProgress(videoProgress);

        // Responsive cookie framing scale & mobile/portrait-tablet upward glide across e1
        // Gives Tablet (768x1024) generous zero-overlap clearance above & below cookie in Ch 2, 3 & 4!
        const scale = mobile ? 1.44 : tablet ? 1.02 : 0.85;
        const offsetY = mobile
          ? 0.02 + e1 * 0.145
          : tablet
            ? 0.02 + e1 * 0.115
            : 0.0;
        const applyCornerMatte = !frame.isPoster;

        const renderSig = `${frame.frameKey}|${scale.toFixed(3)}|${offsetY.toFixed(4)}|${applyCornerMatte ? 1 : 0}`;
        if (frame.source && (forceWebglRedraw || renderSig !== lastRenderSigRef.current)) {
          if (frame.frameKey !== lastFrameKeyRef.current || forceWebglRedraw) {
            const uploaded = stage.uploadTexture(frame.source);
            if (uploaded) {
              lastFrameKeyRef.current = frame.frameKey;
            }
          }
          stage.render({ scale, offsetY, applyCornerMatte });
          lastRenderSigRef.current = renderSig;
        }
      }

      // 4. Plane 2.5: Chapter 1 Oven Steam Wisps (active u <= 26)
      if (steamRef.current) {
        const steamOpacity = 1 - clamp01((u - 16) / 10);
        steamRef.current.style.opacity = steamOpacity.toFixed(3);
        steamRef.current.dataset.paused = u > 26 ? 'true' : 'false';
        steamRef.current.style.visibility = steamOpacity <= 0.01 ? 'hidden' : 'visible';
      }

      // 5. Chapter 1 Foreground (#c1) exit/re-entry across u: 14..24
      if (ch1FgRef.current) {
        const pOut = clamp01((u - 14) / 10);
        const op = 1 - pOut;
        const ty = -24 * pOut;
        ch1FgRef.current.style.opacity = op.toFixed(3);
        ch1FgRef.current.style.transform = `translate3d(0, ${ty.toFixed(2)}px, 0)`;
        ch1FgRef.current.style.pointerEvents = op > 0.35 ? 'auto' : 'none';
        ch1FgRef.current.style.visibility = op <= 0.01 ? 'hidden' : 'visible';
      }

      // 6. Chapter 2 Foreground (#c2): Per-letter blur-to-sharp + controls
      if (ch2WrapRef.current) {
        const ch2Exit = clamp01((u - 58) / 7);
        const ch2Visible = u >= 30 && ch2Exit < 0.995;
        const wrapOpacity = 1 - ch2Exit;
        const wrapShift = -14 * ch2Exit;

        ch2WrapRef.current.style.visibility = ch2Visible ? 'visible' : 'hidden';
        ch2WrapRef.current.style.opacity = wrapOpacity.toFixed(3);
        ch2WrapRef.current.style.transform = `translate3d(0, ${wrapShift.toFixed(2)}px, 0)`;
        ch2WrapRef.current.style.pointerEvents =
          u >= 38 && u <= 60 ? 'auto' : 'none';

        if (ch2Visible) {
          const maxBlur = mobile ? 6 : 8;
          applySplitBlurProgress(ch2LeftTokensRef.current, u, 33.5, 43.0, maxBlur);
          applySplitBlurProgress(ch2RightTokensRef.current, u, 35.5, 45.0, maxBlur);

          if (ch2LeftMetaRef.current) {
            const pMeta = easeOutCubic(clamp01((u - 36) / 7));
            ch2LeftMetaRef.current.style.opacity = pMeta.toFixed(3);
            ch2LeftMetaRef.current.style.transform = `translate3d(0, ${((1 - pMeta) * 14).toFixed(2)}px, 0)`;
          }

          if (ch2RightControlsRef.current) {
            const pCtrl = easeOutCubic(clamp01((u - 38.5) / 6.5));
            ch2RightControlsRef.current.style.opacity = pCtrl.toFixed(3);
            ch2RightControlsRef.current.style.transform = `translate3d(0, ${((1 - pCtrl) * 18).toFixed(2)}px, 0)`;
          }
        }
      }

      // 7. Chapter 3 Foreground (#c3): 6 SVG Leader Lines + Anchor Dots + Frosted Tags
      if (ch3WrapRef.current) {
        const ch3Enter = u >= 66;
        const ch3Exit = clamp01((u - 91.5) / 6.5);
        const ch3Visible = ch3Enter && ch3Exit < 0.995;
        const ch3GlobalOut = 1 - ch3Exit;

        ch3WrapRef.current.style.visibility = ch3Visible ? 'visible' : 'hidden';
        ch3WrapRef.current.style.pointerEvents = u >= 73 && u <= 92.5 ? 'auto' : 'none';

        if (ch3Visible) {
          if (ch3HeaderRef.current) {
            const pHead = easeOutCubic(clamp01((u - 69) / 6)) * ch3GlobalOut;
            ch3HeaderRef.current.style.opacity = pHead.toFixed(3);
            ch3HeaderRef.current.style.transform = `translate3d(0, ${((1 - pHead) * 16).toFixed(2)}px, 0)`;
          }

          if (desktop) {
            // Pair stagger: (01 & 04), (02 & 05), (03 & 06)
            for (let i = 0; i < ANATOMY_ITEMS.length; i++) {
              const pairIndex = i % 3;
              const lineStart = 71.5 + pairIndex * 1.4;
              const lineDrawIn = easeOutCubic(clamp01((u - lineStart) / 6.2));
              const lineRetract = 1 - easeOutCubic(clamp01((u - 91) / 5.5));
              const lineProg = lineDrawIn * lineRetract;

              const poly = ch3SvgLinesRef.current[i];
              if (poly) {
                poly.style.strokeDashoffset = ((1 - lineProg) * 100).toFixed(2);
              }

              const dotProg = easeOutCubic(clamp01((u - (lineStart - 1)) / 3.8)) * lineRetract;
              const dot = ch3DotsRef.current[i];
              if (dot) {
                dot.style.opacity = dotProg.toFixed(3);
                dot.style.transform = `translate(-50%, -50%) scale(${dotProg.toFixed(3)})`;
              }

              const cardStart = lineStart + 3.2;
              const cardProg = easeOutCubic(clamp01((u - cardStart) / 4.8)) * ch3GlobalOut;
              const card = ch3CardsRef.current[i];
              if (card) {
                const dir = ANATOMY_ITEMS[i].side === 'left' ? -1 : 1;
                const shiftX = dir * (1 - cardProg) * 14;
                card.style.opacity = cardProg.toFixed(3);
                card.style.transform = `translate3d(${shiftX.toFixed(2)}px, -50%, 0)`;
              }
            }
          } else {
            const pMob = easeOutCubic(clamp01((u - 72) / 8)) * ch3GlobalOut;
            if (ch3MobileGridRef.current) {
              ch3MobileGridRef.current.style.opacity = pMob.toFixed(3);
              ch3MobileGridRef.current.style.transform = `translate3d(0, ${((1 - pMob) * 14).toFixed(2)}px, 0)`;
            }
            if (ch3MobilePinRef.current) {
              ch3MobilePinRef.current.style.opacity = pMob.toFixed(3);
            }
          }
        }
      }

      // 8. Chapter 4 Foreground (#c4) + Sea Salt Ambient Shimmer
      if (shimmerRef.current) {
        const pShimmer = smoothstep(106, 114, u);
        shimmerRef.current.style.opacity = pShimmer.toFixed(3);
        shimmerRef.current.dataset.active = u >= 106 ? 'true' : 'false';
        shimmerRef.current.style.visibility = pShimmer <= 0.01 ? 'hidden' : 'visible';
      }

      if (ch4WrapRef.current) {
        const ch4Visible = u >= 101;
        ch4WrapRef.current.style.visibility = ch4Visible ? 'visible' : 'hidden';
        ch4WrapRef.current.style.pointerEvents = u >= 111 ? 'auto' : 'none';

        if (ch4Visible) {
          if (ch4HeaderRef.current) {
            const pH = easeOutCubic(clamp01((u - 103) / 8));
            ch4HeaderRef.current.style.opacity = pH.toFixed(3);
            ch4HeaderRef.current.style.transform = `translate3d(0, ${((1 - pH) * 16).toFixed(2)}px, 0)`;
            ch4HeaderRef.current.style.filter =
              pH >= 0.995 ? 'none' : `blur(${((1 - pH) * 6).toFixed(2)}px)`;
          }

          const pCards = easeOutCubic(clamp01((u - 108) / 7.5));
          if (ch4LeftCardRef.current) {
            ch4LeftCardRef.current.style.opacity = pCards.toFixed(3);
            ch4LeftCardRef.current.style.transform = `translate3d(${((1 - pCards) * -16).toFixed(2)}px, -50%, 0)`;
          }
          if (ch4RightCardRef.current) {
            ch4RightCardRef.current.style.opacity = pCards.toFixed(3);
            ch4RightCardRef.current.style.transform = `translate3d(${((1 - pCards) * 16).toFixed(2)}px, -50%, 0)`;
          }
          if (ch4MobileCardsRef.current) {
            ch4MobileCardsRef.current.style.opacity = pCards.toFixed(3);
            ch4MobileCardsRef.current.style.transform = `translate3d(0, ${((1 - pCards) * 12).toFixed(2)}px, 0)`;
          }

          if (ch4CtasRef.current) {
            const pCta = easeOutCubic(clamp01((u - 112) / 6.5));
            ch4CtasRef.current.style.opacity = pCta.toFixed(3);
            ch4CtasRef.current.style.transform = `translate3d(0, ${((1 - pCta) * 16).toFixed(2)}px, 0)`;
          }

          if (ch4DisclosureRef.current) {
            const pDisc = easeOutCubic(clamp01((u - 115) / 6));
            ch4DisclosureRef.current.style.opacity = (pDisc * 0.84).toFixed(3);
          }
        }
      }

      // 9. Adaptive Chrome Polarity (discrete React state emission ONLY on boundary crossing!)
      const nextChrome = computeChromeBandState(u, vh, desktop);
      if (!chromeStatesEqual(chromeRef.current, nextChrome)) {
        const chapterChanged = chromeRef.current.activeChapter !== nextChrome.activeChapter;
        chromeRef.current = nextChrome;
        onChromeChange(nextChrome);
        if (chapterChanged) {
          setActiveChapter(nextChrome.activeChapter);
        }
      }
    },
    [onChromeChange]
  );

  // Unified rAF critically damped spring driver (auto-pauses when settled -> 0% idle CPU!)
  const startSpringLoop = useCallback(() => {
    if (rafIdRef.current !== null) return;
    lastTimeRef.current = performance.now();

    const tick = (now: number) => {
      const dtSec = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      const step = stepCriticalSpring(
        currentURef.current,
        targetURef.current,
        velocityRef.current,
        dtSec
      );
      currentURef.current = step.u;
      velocityRef.current = step.v;

      applyFrameAtU(step.u);

      if (step.settled) {
        rafIdRef.current = null;
      } else {
        rafIdRef.current = requestAnimationFrame(tick);
      }
    };

    rafIdRef.current = requestAnimationFrame(tick);
  }, [applyFrameAtU]);

  // Expose instant jump-scroll handoff to critically damped spring
  const jumpToChapter = useCallback(
    (chapter: ChapterIndex) => {
      const anchorU = CHAPTER_META[chapter].anchorU;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const targetY = Math.round((anchorU / TOTAL_UNITS) * maxScroll);
      targetURef.current = anchorU;
      // Instant native scrollTo so the critically damped spring (OM=7, +/-48 u/s) owns 100% of travel!
      window.scrollTo({ top: targetY, behavior: 'auto' });
      startSpringLoop();
    },
    [startSpringLoop]
  );

  useImperativeHandle(stageRef, () => ({ jumpToChapter }), [jumpToChapter]);

  // Mount WebGL Chroma-Key Renderer + Progressive Video Frame Cache
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const stage = new ChromaKeyStage(canvas, () => {
      setWebglFailed(true);
    });

    if (!stage.isReady()) {
      setWebglFailed(true);
      stage.dispose();
      return;
    }

    webglStageRef.current = stage;
    const maxDpr = isMobileRef.current ? 1.5 : 2;
    stage.resize(window.innerWidth, window.innerHeight, maxDpr);

    const cache = new VideoFrameCache(
      MEDIA_ASSETS.heroPoster,
      MEDIA_ASSETS.heroVideo,
      isMobileRef.current,
      {
        onPosterReady: () => {
          applyFrameAtU(currentURef.current, true);
        },
        onFrameDecoded: (count) => {
          // Immediately refresh current frame as key frames become ready
          if (count <= 14 || count % 8 === 0) {
            applyFrameAtU(currentURef.current, true);
          }
        },
        onComplete: () => {
          applyFrameAtU(currentURef.current, true);
        },
      }
    );
    frameCacheRef.current = cache;

    // Initial sync with current scrollY (supports page reload mid-scroll!)
    const initialU = readScrollTargetU();
    currentURef.current = initialU;
    targetURef.current = initialU;
    applyFrameAtU(initialU, true);

    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      cache.dispose();
      frameCacheRef.current = null;
      stage.dispose();
      webglStageRef.current = null;
    };
  }, [applyFrameAtU, readScrollTargetU]);

  // Passive scroll listener feeding the critically damped spring
  useEffect(() => {
    const onScroll = () => {
      if (isDrawerOpenRef.current) return;
      targetURef.current = readScrollTargetU();
      startSpringLoop();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [readScrollTargetU, startSpringLoop]);

  // Resize WebGL viewport cleanly when window dimensions change
  useEffect(() => {
    const stage = webglStageRef.current;
    if (stage && stage.isReady()) {
      stage.resize(viewport.width, viewport.height, viewport.isMobile ? 1.5 : 2);
      lastRenderSigRef.current = '';
    }
    applyFrameAtU(currentURef.current, true);
  }, [viewport.width, viewport.height, viewport.isMobile, applyFrameAtU]);

  return (
    <div className="relative w-full">
      {/* Tall Virtual Scroll Spacer */}
      <div ref={spacerRef} className="scroll-spacer" aria-hidden="true" />

      {/* Pinned 100vw x 100dvh Cinema Stage */}
      <div
        data-active-chapter={activeChapter}
        className="fixed inset-0 h-[100dvh] w-full overflow-hidden"
      >
        {/* ============================================================
            PLANE 0 (z-0): SLIDING CHAPTER BACKDROPS (#b1 - #b4)
            ============================================================ */}
        {/* #b1: Chapter 1 — Warm Studio Cream */}
        <div
          id="b1"
          data-chapter-bg="1"
          className="absolute inset-0 z-[0] bg-[#FAF4EA]"
          aria-hidden="true"
        />

        {/* #b2: Chapter 2 — Split Warm Cream / Crumble Cobalt (Top/Bottom on Mobile & Portrait Tablet < 1024px; 50/50 Vertical Split on Desktop >= 1024px) */}
        <div
          id="b2"
          data-chapter-bg="2"
          ref={bg2Ref}
          style={{ transform: 'translate3d(0, 100%, 0)', visibility: 'hidden' }}
          className="absolute inset-0 z-[1] grid grid-rows-[46fr_54fr] lg:grid-cols-2 lg:grid-rows-1"
          aria-hidden="true"
        >
          <div className="h-full w-full bg-[#FAF4EA]" />
          <div className="h-full w-full bg-[#000096]" />
        </div>

        {/* #b3: Chapter 3 — Dark Fudge Cocoa */}
        <div
          id="b3"
          data-chapter-bg="3"
          ref={bg3Ref}
          style={{ transform: 'translate3d(0, 100%, 0)', visibility: 'hidden' }}
          className="crumble-ch3-backdrop absolute inset-0 z-[2]"
          aria-hidden="true"
        />

        {/* #b4: Chapter 4 — Deep Royal Cobalt + Midnight Cocoa Vignette */}
        <div
          id="b4"
          data-chapter-bg="4"
          ref={bg4Ref}
          style={{ transform: 'translate3d(0, 100%, 0)', visibility: 'hidden' }}
          className="crumble-ch4-backdrop absolute inset-0 z-[3]"
          aria-hidden="true"
        />

        {/* ============================================================
            PLANE 1 (z-10): BEHIND-COOKIE MONUMENTAL "CRUMBLE." WORDMARK
            ============================================================ */}
        <div
          ref={megaWordmarkRef}
          data-el="ch1-mega-wordmark"
          aria-hidden="true"
          className="anim-mega-mount pointer-events-none absolute inset-x-0 top-[44%] z-[10] flex select-none justify-center px-3 md:top-[43%]"
        >
          <span
            className="text-center font-sans leading-[0.84] font-extrabold tracking-[-0.045em] text-[#000096] uppercase"
            style={{ fontSize: 'var(--text-display-mega)' }}
          >
            CRUMBLE.
          </span>
        </div>

        {/* ============================================================
            PLANE 2 (z-20): WEBGL CHROMA-KEY SCRUBBED COOKIE CANVAS
            ============================================================ */}
        <div className="pointer-events-none fixed inset-0 z-[20] flex items-center justify-center">
          {!webglFailed ? (
            <canvas
              ref={canvasRef}
              data-stage="webgl-cookie"
              aria-hidden="true"
              className="h-full w-full"
            />
          ) : (
            <div className="w-[82vw] max-w-[740px]">
              <ChromaKeyedStaticCookie />
            </div>
          )}
        </div>

        {/* ============================================================
            PLANE 2.5 (z-25): SUBTLE ATMOSPHERIC ACCENTS (CH 1 & CH 4)
            ============================================================ */}
        <OvenSteamWisps containerRef={steamRef} isMobile={viewport.isMobile} />
        <SeaSaltShimmer containerRef={shimmerRef} isMobile={viewport.isMobile} />

        {/* ============================================================
            PLANE 3 (z-30): CHAPTER FOREGROUNDS (#c1 - #c4)
            ============================================================ */}

        {/* #c1 — CHAPTER 1: WARM STUDIO CREAM ARRIVAL */}
        <section
          id="c1"
          aria-label="Chapter 1: Salted Caramel Brownie Arrival"
          ref={ch1FgRef}
          data-surface-polarity="light"
          inert={activeChapter !== 1 ? true : undefined}
          className="absolute inset-0 z-[30] mx-auto flex w-full max-w-[1360px] flex-col justify-between px-5 pt-[74px] pb-[68px] md:px-7 md:pt-[90px] md:pb-[76px] lg:flex-row lg:items-end lg:px-10 lg:pt-[96px] lg:pb-[74px]"
        >
          {/* Left / Mobile-Top Editorial Headline */}
          <div className="max-w-[500px] lg:pb-1">
            <p
              data-el="ch1-eyebrow"
              className="anim-rise-1 font-mono text-[10.5px] font-medium tracking-[0.12em] text-[#9A5A0E] uppercase sm:text-[11px]"
            >
              Monthly Drop · 5.0★ (3 Reviews) · Baked Fresh
            </p>
            <h1
              data-el="ch1-h1"
              className="mt-1.5 font-serif leading-[0.93] tracking-[-0.02em]"
              style={{ fontSize: 'var(--text-display-hero)' }}
            >
              <span className="block overflow-hidden">
                <span className="anim-line-1 block text-[#000096]">Salted Caramel</span>
              </span>
              <span className="block overflow-hidden">
                <span className="anim-line-2 block italic text-[#26130C]">
                  Brownie Cookie
                </span>
              </span>
            </h1>

            {/* Desktop CTA right beneath headline */}
            <div data-el="ch1-cta" className="anim-rise-cta mt-5 hidden lg:flex lg:items-center lg:gap-4">
              <PillButton
                variant="cobalt-solid"
                size="md"
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                onClick={(e) => openDrawer('box', e.currentTarget)}
              >
                Order Box
              </PillButton>
              <button
                type="button"
                onClick={() => jumpToChapter(2)}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-[#5C4A42] transition-colors hover:bg-[#000096]/6 hover:text-[#000096]"
              >
                <span>Break it open</span>
                <ArrowDown className="anim-cue-bob h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right / Mobile-Bottom Telemetry & CTA */}
          <div className="flex flex-col items-start gap-3 lg:items-end lg:pb-1.5 lg:text-right">
            <div
              data-el="ch1-telemetry"
              className="anim-rise-telemetry font-mono text-[10.5px] leading-[1.6] font-medium tracking-[0.1em] text-[#5C4A42] uppercase tabular-nums sm:text-[11px]"
            >
              <span className="text-[#9A5A0E]">RS. 1,950 · BOX OF 4</span>
              <span className="mx-2 opacity-40" aria-hidden="true">
                ·
              </span>
              <span>10 DAYS AIRTIGHT</span>
              <span className="hidden sm:inline">
                <span className="mx-2 opacity-40" aria-hidden="true">
                  ·
                </span>
                &lt;60S MICROWAVE
              </span>
            </div>

            {/* Mobile / Tablet primary CTA */}
            <div className="anim-rise-cta flex w-full flex-col items-start gap-2 sm:flex-row sm:items-center lg:hidden">
              <PillButton
                variant="cobalt-solid"
                size="md"
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                onClick={(e) => openDrawer('box', e.currentTarget)}
                className="w-full max-w-[260px] sm:w-auto"
              >
                Order Box
              </PillButton>
              <button
                type="button"
                onClick={() => jumpToChapter(2)}
                data-el="ch1-scroll-cue"
                className="anim-rise-cue inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 px-1 font-mono text-[10.5px] font-medium tracking-[0.1em] text-[#5C4A42] uppercase hover:text-[#000096]"
              >
                <span>Scroll to break open</span>
                <ArrowDown className="anim-cue-bob h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Desktop subtle scroll cue */}
            <button
              type="button"
              onClick={() => jumpToChapter(2)}
              className="anim-rise-cue hidden cursor-pointer items-center gap-1.5 font-mono text-[10.5px] font-medium tracking-[0.11em] text-[#5C4A42] uppercase transition-colors hover:text-[#000096] lg:inline-flex"
            >
              <span>Scroll to reveal molten center</span>
              <ArrowDown className="anim-cue-bob h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* #c2 — CHAPTER 2: SPLIT CREAM / COBALT — MOLTEN CENTER */}
        <section
          id="c2"
          aria-label="Chapter 2: Molten Center and Box Configuration"
          ref={ch2WrapRef}
          inert={activeChapter !== 2 ? true : undefined}
          style={{ visibility: 'hidden', opacity: 0 }}
          className="absolute inset-0 z-[30] mx-auto flex w-full max-w-[1360px] flex-col justify-between px-5 pt-[68px] pb-[62px] md:px-8 md:pt-[84px] md:pb-[74px] lg:grid lg:grid-cols-2 lg:items-center lg:px-10 lg:pt-0 lg:pb-0"
        >
          {/* Left (Desktop >= 1024px) / Top (Mobile & Portrait Tablet < 1024px) Warm Cream Flank */}
          <div
            data-surface-polarity="light"
            className="max-w-[300px] sm:max-w-[460px] lg:max-w-[330px]"
          >
            <p className="font-mono text-[10px] font-medium tracking-[0.12em] text-[#9A5A0E] uppercase sm:text-[11px]">
              02 / Craft &amp; Pull
            </p>
            <SplitBlurHeadline
              segments={CH2_LEFT_SEGMENTS}
              ariaLabel="Molten Center"
              mode={viewport.isMobile ? 'word' : 'char'}
              itemRefs={ch2LeftTokensRef}
              className="mt-1 font-serif text-[clamp(2.05rem,4.5vw,4.25rem)] leading-[0.94] tracking-[-0.02em] text-[#000096]"
            />
            <div ref={ch2LeftMetaRef} style={{ opacity: 0 }} className="mt-2 md:mt-2.5 lg:mt-3.5">
              <p className="text-[13px] leading-[1.5] text-[#5C4A42] md:text-[14.5px] md:leading-[1.55]">
                Crinkly dark brownie crust parted warm to reveal golden salted caramel stretched rich and slow.
              </p>
              <p className="mt-3 hidden font-mono text-[10.5px] font-medium tracking-[0.11em] text-[#9A5A0E] uppercase lg:block">
                Baked Fresh · Big Cookies
              </p>
            </div>
          </div>

          {/* Right (Desktop >= 1024px) / Bottom (Mobile & Portrait Tablet < 1024px) Crumble Cobalt Flank */}
          <div
            data-surface-polarity="dark"
            className="w-full md:mx-auto md:max-w-[460px] lg:mx-0 lg:ml-auto lg:max-w-[356px]"
          >
            <p className="hidden font-mono text-[10.5px] font-medium tracking-[0.12em] text-[#FFB74A] uppercase md:block">
              Monthly Drop Pack
            </p>
            <SplitBlurHeadline
              segments={CH2_RIGHT_SEGMENTS}
              ariaLabel="Slow-Simmered"
              mode={viewport.isMobile ? 'word' : 'char'}
              itemRefs={ch2RightTokensRef}
              className="font-serif text-[clamp(1.95rem,4.3vw,4.05rem)] leading-[0.95] tracking-[-0.02em] text-[#FBF8F3] md:mt-1"
            />

            <div
              ref={ch2RightControlsRef}
              style={{ opacity: 0 }}
              className="mt-2.5 space-y-2.5 md:mt-3.5 md:space-y-3"
            >
              <p className="hidden text-[14px] leading-[1.55] text-[#D8CEC4] lg:block">
                Pick your pack tier below — every toggle syncs straight into your custom Crumble Box.
              </p>

              <PackSizeToggle
                value={packSize}
                onChange={setPackSize}
                surface="cobalt-stage"
                layoutId="ch2-pack-pill"
                compact={viewport.isMobile}
              />

              <GiftSlipToggle
                checked={isGiftSlip}
                onChange={toggleGiftSlip}
                variant="stage-pill"
              />

              <PillButton
                variant="amber-solid"
                size="md"
                fullWidth
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                onClick={(e) => openDrawer('box', e.currentTarget)}
              >
                Customize Box — {formatPkr(pricePkr)}
              </PillButton>
            </div>
          </div>
        </section>

        {/* #c3 — CHAPTER 3: DARK FUDGE COCOA — WHAT GOES INSIDE */}
        <section
          id="c3"
          aria-label="Chapter 3: What Goes Inside Ingredient Anatomy"
          ref={ch3WrapRef}
          inert={activeChapter !== 3 ? true : undefined}
          style={{ visibility: 'hidden' }}
          className="absolute inset-0 z-[30]"
        >
          <Chapter3Anatomy
            isDesktop={viewport.isDesktop}
            isTablet={viewport.isTablet}
            viewportWidth={viewport.width}
            isInteractive={activeChapter === 3}
            refs={{
              headerRef: ch3HeaderRef,
              svgLineRefs: ch3SvgLinesRef,
              dotRefs: ch3DotsRef,
              cardRefs: ch3CardsRef,
              mobileGridRef: ch3MobileGridRef,
              mobilePinRef: ch3MobilePinRef,
            }}
          />
        </section>

        {/* #c4 — CHAPTER 4: DEEP ROYAL COBALT FINALE — FINISH & CRAVE */}
        <section
          id="c4"
          aria-label="Chapter 4: Finish and Crave Finale"
          ref={ch4WrapRef}
          data-surface-polarity="dark"
          inert={activeChapter !== 4 ? true : undefined}
          style={{ visibility: 'hidden' }}
          className="absolute inset-0 z-[30]"
        >
          {/* Upper Centered Finale Headline */}
          <div
            ref={ch4HeaderRef}
            style={{ opacity: 0, transform: 'translate3d(0, 16px, 0)' }}
            className="pointer-events-none absolute inset-x-0 top-[68px] px-5 text-center md:top-[82px]"
          >
            <p className="font-mono text-[10.5px] font-medium tracking-[0.12em] text-[#FFB74A] uppercase sm:text-[11px]">
              04 / Monthly Drop Finale
            </p>
            <h2
              className="mt-1 font-serif leading-[0.94] tracking-[-0.02em] text-[#FBF8F3]"
              style={{ fontSize: 'var(--text-display-hero)' }}
            >
              Finish &amp; <span className="italic text-[#FFB74A]">Crave</span>
            </h2>
          </div>

          {/* Desktop Left & Right Sparkling Topping & Proof Callouts */}
          <div
            ref={ch4LeftCardRef}
            style={{ opacity: 0, transform: 'translate3d(-16px, -50%, 0)' }}
            className="crumble-glass-dark absolute top-[50%] left-10 hidden w-[280px] p-4 lg:block"
          >
            <div className="flex items-center gap-2 font-mono text-[10.5px] font-medium tracking-[0.1em] text-[#FFB74A] uppercase">
              <Sparkles className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Flaky Sea Salt Crystals</span>
            </div>
            <p className="mt-2 text-[13.5px] leading-[1.55] text-[#FBF8F3]">
              Crisp white sea-salt flakes raining over warm golden caramel glaze.
            </p>
            <p className="mt-2.5 flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#FFB74A]">
              <Star className="h-3.5 w-3.5 fill-[#FFB74A] text-[#FFB74A]" aria-hidden="true" />
              <span>5.0 ★ Rated Monthly Drop (3 reviews)</span>
            </p>
          </div>

          <div
            ref={ch4RightCardRef}
            style={{ opacity: 0, transform: 'translate3d(16px, -50%, 0)' }}
            className="crumble-glass-dark absolute top-[50%] right-10 hidden w-[280px] p-4 lg:block"
          >
            <div className="flex items-center gap-2 font-mono text-[10.5px] font-medium tracking-[0.1em] text-[#FFB74A] uppercase">
              <Flame className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>10 Days · &lt;60s Reheat</span>
            </div>
            <p className="mt-2 text-[13.5px] leading-[1.55] text-[#FBF8F3]">
              Sealed fresh up to 10 days in an airtight jar; microwave under 1 minute until molten.
            </p>
            <p className="mt-2.5 font-mono text-[10.5px] tracking-[0.09em] text-[#D8CEC4] uppercase">
              7-City Nationwide Pakistan Courier
            </p>
          </div>

          {/* Lower Conversion Band + Mobile/Tablet Compact Proof Cards + Disclosure (Extra clearance above bottom dash hover tooltips!) */}
          <div className="absolute inset-x-0 bottom-[66px] mx-auto flex w-full max-w-[780px] flex-col items-center px-5 md:bottom-[98px] md:px-7 lg:bottom-[104px]">
            {/* Compact 2-Column Proof Cards on Mobile & Tablet */}
            <div
              ref={ch4MobileCardsRef}
              style={{ opacity: 0, transform: 'translate3d(0, 12px, 0)' }}
              className="mb-3.5 grid w-full max-w-[540px] grid-cols-2 gap-2.5 lg:hidden"
            >
              <div className="crumble-glass-dark p-3 text-left">
                <p className="flex items-center gap-1 font-mono text-[10px] font-medium text-[#FFB74A] uppercase">
                  <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Flaky Sea Salt</span>
                </p>
                <p className="mt-1 text-[11.5px] leading-snug text-[#FBF8F3]">
                  5.0 ★ Rated Monthly Drop
                </p>
              </div>
              <div className="crumble-glass-dark p-3 text-left">
                <p className="flex items-center gap-1 font-mono text-[10px] font-medium text-[#FFB74A] uppercase">
                  <Flame className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>10d · &lt;60s</span>
                </p>
                <p className="mt-1 text-[11.5px] leading-snug text-[#FBF8F3]">
                  Airtight jar · Gooey warm
                </p>
              </div>
            </div>

            {/* Dual Conversion CTAs */}
            <div
              ref={ch4CtasRef}
              style={{ opacity: 0, transform: 'translate3d(0, 16px, 0)' }}
              className="flex w-full flex-col items-center justify-center gap-2.5 sm:w-auto sm:flex-row sm:gap-3.5"
            >
              <PillButton
                variant="amber-solid"
                size="lg"
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                onClick={(e) => openDrawer('box', e.currentTarget)}
                className="w-full sm:w-auto"
              >
                Build Your Box — {formatPkr(pricePkr)}
              </PillButton>
              <PillButton
                variant="glass-dark"
                size="lg"
                onClick={(e) => openDrawer('menu', e.currentTarget)}
                className="w-full sm:w-auto"
              >
                Explore Menu &amp; Story
              </PillButton>
            </div>

            {/* Mandatory Tasteful Portfolio Disclosure Line */}
            <p
              ref={ch4DisclosureRef}
              style={{ opacity: 0 }}
              className="mt-3.5 max-w-[660px] text-center font-mono text-[9.5px] leading-[1.45] tracking-[0.09em] text-[#D8CEC4] uppercase sm:text-[10px]"
            >
              Unofficial Concept Redesign · Portfolio Showcase for Crumble Pakistan · Not affiliated with Crumble Pakistan
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
