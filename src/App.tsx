import { useCallback, useEffect, useRef, useState } from 'react';
import { domAnimation, LazyMotion } from 'motion/react';
import { BoxProvider, useBox } from './context/BoxContext';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useViewportTier } from './hooks/useViewportTier';
import { AdaptiveTopNav } from './components/layout/AdaptiveTopNav';
import { ChapterProgressDashes } from './components/layout/ChapterProgressDashes';
import { SlideOverDrawer } from './components/drawer/SlideOverDrawer';
import { ReducedMotionStage } from './components/stage/ReducedMotionStage';
import { ScrollStage, type ScrollStageHandle } from './components/stage/ScrollStage';
import { StatusToast } from './components/ui/StatusToast';
import type { ChapterIndex, ChromeBandState } from './types/crumble';

const INITIAL_CHROME: ChromeBandState = {
  activeChapter: 1,
  topLeftPolarity: 'light',
  topRightPolarity: 'light',
  bottomPolarity: 'light',
  useBottomSplitCapsule: false,
  isCh4Finale: false,
};

function CrumbleExperience() {
  const reducedMotion = useReducedMotion();
  const viewport = useViewportTier();
  const { isDrawerOpen, openDrawer } = useBox();

  const [chrome, setChrome] = useState<ChromeBandState>(INITIAL_CHROME);
  const [scrollbarComp, setScrollbarComp] = useState<number>(0);
  const stageRef = useRef<ScrollStageHandle | null>(null);

  // Scrollbar-compensated scroll lock preserving exact window.scrollY & frozen WebGL frame!
  useEffect(() => {
    if (!isDrawerOpen) {
      document.documentElement.style.overflow = '';
      document.documentElement.style.paddingRight = '';
      setScrollbarComp(0);
      return;
    }

    const sbWidth = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
    document.documentElement.style.overflow = 'hidden';
    if (sbWidth > 0) {
      document.documentElement.style.paddingRight = `${sbWidth}px`;
    }
    setScrollbarComp(sbWidth);

    return () => {
      document.documentElement.style.overflow = '';
      document.documentElement.style.paddingRight = '';
      setScrollbarComp(0);
    };
  }, [isDrawerOpen]);

  const handleSelectChapter = useCallback((chapter: ChapterIndex) => {
    stageRef.current?.jumpToChapter(chapter);
  }, []);

  const handleReturnTop = useCallback(() => {
    stageRef.current?.jumpToChapter(1);
  }, []);

  return (
    <div className="relative min-h-[100dvh] w-full">
      {/* Keyboard Accessibility Skip Link (z-70) */}
      <button
        type="button"
        onClick={(e) => openDrawer('box', e.currentTarget)}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3.5 focus:left-3.5 focus:z-[70] focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-full focus:bg-[#000096] focus:px-5 focus:text-[13px] focus:font-semibold focus:text-[#FBF8F3] focus:shadow-lg"
      >
        Skip to Box Builder &amp; Menu
      </button>

      {/* Persistent Adaptive Top Chrome (z-40) */}
      <AdaptiveTopNav
        chrome={chrome}
        onReturnTop={handleReturnTop}
        rightPaddingCompensation={scrollbarComp}
      />

      {/* Primary Stage (inert when Slide-Over Drawer holds modal focus) */}
      <main
        id="main-stage"
        inert={isDrawerOpen ? true : undefined}
        aria-hidden={isDrawerOpen ? true : undefined}
      >
        {reducedMotion ? (
          <ReducedMotionStage
            isDesktop={viewport.isDesktop}
            onChromeChange={setChrome}
            stageRef={stageRef}
          />
        ) : (
          <ScrollStage
            viewport={viewport}
            onChromeChange={setChrome}
            stageRef={stageRef}
          />
        )}
      </main>

      {/* Persistent Bottom 4-Chapter Progress Dash Bar (z-40) */}
      <ChapterProgressDashes
        chrome={chrome}
        onSelectChapter={handleSelectChapter}
        rightPaddingCompensation={scrollbarComp}
      />

      {/* 4-Tab Interactive Slide-Over Drawer (z-50 / z-55) */}
      <SlideOverDrawer
        isMobile={viewport.isMobile}
        reducedMotion={reducedMotion}
      />

      {/* Global Polite Status Toast + ARIA Live Region (z-60) */}
      <StatusToast reducedMotion={reducedMotion} />
    </div>
  );
}

export default function App() {
  return (
    <LazyMotion features={domAnimation} strict>
      <BoxProvider>
        <CrumbleExperience />
      </BoxProvider>
    </LazyMotion>
  );
}
