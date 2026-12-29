import { useEffect, useImperativeHandle, useRef } from 'react';
import { ArrowRight, Flame, Sparkles, Star } from 'lucide-react';
import { useBox } from '../../context/BoxContext';
import { formatPkr } from '../../data/catalog';
import type { ChapterIndex, ChromeBandState } from '../../types/crumble';
import { ChromaKeyedStaticCookie } from '../ui/ChromaKeyedStaticCookie';
import { GiftSlipToggle } from '../ui/GiftSlipToggle';
import { PackSizeToggle } from '../ui/PackSizeToggle';
import { PillButton } from '../ui/PillButton';
import { Chapter3Anatomy } from './Chapter3Anatomy';
import type { ScrollStageHandle } from './ScrollStage';

export interface ReducedMotionStageProps {
  isDesktop: boolean;
  onChromeChange: (state: ChromeBandState) => void;
  stageRef?: React.Ref<ScrollStageHandle>;
}

/**
 * Full prefers-reduced-motion: reduce Vertical Editorial Layout
 * - Zero scroll hijacking, zero spring blur, zero steam/shimmer animations
 * - All 4 chapters stacked cleanly with one-shot chroma-keyed Frame-0 cookie visuals
 *   (zero neon green boxes!), live Box Builder toggles, and IntersectionObserver chrome polarity.
 */
export function ReducedMotionStage({
  isDesktop,
  onChromeChange,
  stageRef,
}: ReducedMotionStageProps) {
  const { packSize, isGiftSlip, pricePkr, setPackSize, toggleGiftSlip, openDrawer } =
    useBox();

  const sectionRefs = useRef<Record<ChapterIndex, HTMLElement | null>>({
    1: null,
    2: null,
    3: null,
    4: null,
  });

  useImperativeHandle(
    stageRef,
    () => ({
      jumpToChapter: (chapter: ChapterIndex) => {
        sectionRefs.current[chapter]?.scrollIntoView({ behavior: 'auto', block: 'start' });
      },
    }),
    []
  );

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length === 0) return;

        const ch = Number(
          (visible[0].target as HTMLElement).dataset.chapter
        ) as ChapterIndex;
        if (!ch) return;

        const isDark = ch >= 3;
        onChromeChange({
          activeChapter: ch,
          topLeftPolarity: isDark ? 'dark' : 'light',
          topRightPolarity: ch === 2 && isDesktop ? 'dark' : isDark ? 'dark' : 'light',
          bottomPolarity: ch === 1 ? 'light' : 'dark',
          useBottomSplitCapsule: ch === 2 && isDesktop,
          isCh4Finale: ch === 4,
        });
      },
      { threshold: [0.35, 0.6] }
    );

    ([1, 2, 3, 4] as ChapterIndex[]).forEach((idx) => {
      const el = sectionRefs.current[idx];
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [isDesktop, onChromeChange]);

  return (
    <div className="w-full">
      {/* CHAPTER 1 — Warm Studio Cream */}
      <section
        id="chapter-1"
        data-chapter="1"
        data-surface-polarity="light"
        ref={(el) => {
          sectionRefs.current[1] = el;
        }}
        className="relative flex min-h-[88vh] flex-col items-center justify-center bg-[#FAF4EA] px-5 pt-24 pb-20 md:px-10"
      >
        <div className="mx-auto flex w-full max-w-[1280px] flex-col items-center text-center">
          <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#9A5A0E] uppercase">
            Monthly Drop · 5.0★ (3 Reviews) · Baked Fresh
          </p>
          <h1
            className="mt-2 font-serif leading-[0.94] tracking-[-0.02em]"
            style={{ fontSize: 'var(--text-display-hero)' }}
          >
            <span className="text-[#000096]">Salted Caramel </span>
            <span className="italic text-[#26130C]">Brownie Cookie</span>
          </h1>

          <div className="relative my-6 flex w-full max-w-[680px] items-center justify-center">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute font-sans leading-none font-extrabold tracking-[-0.045em] text-[#000096]/14 uppercase select-none"
              style={{ fontSize: 'clamp(4rem, 15vw, 11rem)' }}
            >
              CRUMBLE.
            </span>
            <ChromaKeyedStaticCookie className="relative z-10 max-w-[540px]" />
          </div>

          <p className="font-mono text-[11px] font-medium tracking-[0.1em] text-[#5C4A42] uppercase tabular-nums">
            <span className="text-[#9A5A0E]">RS. 1,950 · BOX OF 4</span> · 10 DAYS AIRTIGHT · &lt;60S MICROWAVE
          </p>

          <div className="mt-6">
            <PillButton
              variant="cobalt-solid"
              size="lg"
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              onClick={(e) => openDrawer('box', e.currentTarget)}
            >
              Order Box
            </PillButton>
          </div>
        </div>
      </section>

      {/* CHAPTER 2 — Split Warm Cream / Crumble Cobalt */}
      <section
        id="chapter-2"
        data-chapter="2"
        ref={(el) => {
          sectionRefs.current[2] = el;
        }}
        className="grid min-h-[84vh] grid-cols-1 lg:grid-cols-2"
      >
        <div
          data-surface-polarity="light"
          className="flex flex-col justify-center bg-[#FAF4EA] px-6 py-16 md:px-12 lg:px-16"
        >
          <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#9A5A0E] uppercase">
            02 / Craft &amp; Pull
          </p>
          <h2
            className="mt-2 font-serif leading-[0.95] text-[#000096]"
            style={{ fontSize: 'var(--text-display-chapter)' }}
          >
            Molten <span className="italic">Center</span>
          </h2>
          <p className="mt-4 max-w-[42ch] text-[15.5px] leading-[1.65] text-[#5C4A42]">
            Crinkly dark brownie crust parted warm to reveal golden salted caramel stretched rich and slow. Baked fresh in chunky bakery-scale rounds.
          </p>
          <p className="mt-5 font-mono text-[11px] font-medium tracking-[0.11em] text-[#9A5A0E] uppercase">
            Baked Fresh · Big Cookies
          </p>
        </div>

        <div
          data-surface-polarity="dark"
          className="flex flex-col justify-center bg-[#000096] px-6 py-16 md:px-12 lg:px-16"
        >
          <div className="max-w-[380px] space-y-4">
            <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#FFB74A] uppercase">
              Monthly Drop Pack
            </p>
            <h2
              className="font-serif italic leading-[0.95] text-[#FBF8F3]"
              style={{ fontSize: 'var(--text-display-chapter)' }}
            >
              Slow-Simmered
            </h2>
            <PackSizeToggle
              value={packSize}
              onChange={setPackSize}
              surface="cobalt-stage"
              layoutId="rm-pack-pill"
              reducedMotion
            />
            <GiftSlipToggle
              checked={isGiftSlip}
              onChange={toggleGiftSlip}
              variant="stage-pill"
              reducedMotion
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

      {/* CHAPTER 3 — Dark Fudge Cocoa Anatomy */}
      <section
        id="chapter-3"
        data-chapter="3"
        data-surface-polarity="dark"
        ref={(el) => {
          sectionRefs.current[3] = el;
        }}
        className="crumble-ch3-backdrop flex min-h-[84vh] flex-col items-center justify-center py-12"
      >
        <div className="mx-auto w-full max-w-[420px] px-5 pt-4">
          <ChromaKeyedStaticCookie />
        </div>
        <Chapter3Anatomy
          isDesktop={isDesktop}
          isTablet={false}
          viewportWidth={1280}
          staticMode
          isInteractive
        />
      </section>

      {/* CHAPTER 4 — Deep Royal Cobalt Finale */}
      <section
        id="chapter-4"
        data-chapter="4"
        data-surface-polarity="dark"
        ref={(el) => {
          sectionRefs.current[4] = el;
        }}
        className="crumble-ch4-backdrop flex min-h-[88vh] flex-col items-center justify-center px-5 pt-20 pb-24 text-center md:px-10"
      >
        <div className="mx-auto flex w-full max-w-[960px] flex-col items-center">
          <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#FFB74A] uppercase">
            04 / Monthly Drop Finale
          </p>
          <h2
            className="mt-2 font-serif leading-[0.94] text-[#FBF8F3]"
            style={{ fontSize: 'var(--text-display-hero)' }}
          >
            Finish &amp; <span className="italic text-[#FFB74A]">Crave</span>
          </h2>

          <div className="mt-8 grid w-full max-w-[680px] grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="crumble-glass-dark p-4 text-left">
              <p className="flex items-center gap-1.5 font-mono text-[10.5px] font-medium text-[#FFB74A] uppercase">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Flaky Sea Salt Crystals</span>
              </p>
              <p className="mt-2 text-[13.5px] text-[#FBF8F3]">
                Crisp white sea-salt flakes over warm caramel glaze.
              </p>
              <p className="mt-2 flex items-center gap-1 font-mono text-[11px] text-[#FFB74A]">
                <Star className="h-3.5 w-3.5 fill-[#FFB74A]" aria-hidden="true" />
                <span>5.0 ★ Rated Monthly Drop (3 reviews)</span>
              </p>
            </div>

            <div className="crumble-glass-dark p-4 text-left">
              <p className="flex items-center gap-1.5 font-mono text-[10.5px] font-medium text-[#FFB74A] uppercase">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                <span>10 Days · &lt;60s Reheat</span>
              </p>
              <p className="mt-2 text-[13.5px] text-[#FBF8F3]">
                Airtight jar freshness up to 10 days; microwave under 1 minute until warm and gooey.
              </p>
            </div>
          </div>

          <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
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

          <p className="mt-8 max-w-[660px] font-mono text-[10px] leading-[1.5] tracking-[0.09em] text-[#D8CEC4]/85 uppercase">
            Unofficial Concept Redesign · Portfolio Showcase for Crumble Pakistan · Not affiliated with Crumble Pakistan
          </p>
        </div>
      </section>
    </div>
  );
}
