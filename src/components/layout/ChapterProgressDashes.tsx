import { useRef } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { CHAPTER_META } from '../../data/catalog';
import type { ChapterIndex, ChromeBandState } from '../../types/crumble';

export interface ChapterProgressDashesProps {
  chrome: ChromeBandState;
  onSelectChapter: (chapter: ChapterIndex) => void;
  rightPaddingCompensation?: number;
}

const CHAPTER_LIST: ChapterIndex[] = [1, 2, 3, 4];

const DASH_SHORT_LABELS: Record<ChapterIndex, string> = {
  1: '01 Arrival',
  2: '02 Molten',
  3: '03 Inside',
  4: '04 Finish',
};

export function ChapterProgressDashes({
  chrome,
  onSelectChapter,
  rightPaddingCompensation = 0,
}: ChapterProgressDashesProps) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const isDark = chrome.bottomPolarity === 'dark';
  const activeMeta = CHAPTER_META[chrome.activeChapter];

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIdx = Math.min(3, idx + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIdx = Math.max(0, idx - 1);
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = 3;
    }

    if (nextIdx !== null && nextIdx !== idx) {
      e.preventDefault();
      const targetChapter = CHAPTER_LIST[nextIdx];
      buttonRefs.current[nextIdx]?.focus();
      onSelectChapter(targetChapter);
    }
  };

  const activeDashColor =
    chrome.activeChapter === 1
      ? 'bg-[#000096]'
      : chrome.activeChapter === 4
        ? 'bg-[#FBF8F3]'
        : 'bg-[#FFB74A]';

  const inactiveDashColor =
    chrome.useBottomSplitCapsule || isDark
      ? 'bg-[#FBF8F3]/34 group-hover:bg-[#FBF8F3]/75'
      : 'bg-[#000096]/28 group-hover:bg-[#000096]/70';

  return (
    <div
      data-surface-polarity={chrome.bottomPolarity}
      style={
        rightPaddingCompensation > 0
          ? { paddingRight: `${rightPaddingCompensation}px` }
          : undefined
      }
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[40]"
    >
      <div className="mx-auto flex h-[56px] w-full max-w-[1360px] items-center justify-center px-5 pb-[max(10px,env(safe-area-inset-bottom))] md:h-[58px] md:justify-between md:px-7 md:pb-3 lg:h-[60px] lg:px-10 lg:pb-4">
        {/* Left: Active Chapter Mono Index (Tablet/Desktop) */}
        <div
          className={[
            'hidden min-w-[180px] font-mono text-[11px] font-medium tracking-[0.11em] uppercase tabular-nums transition-colors duration-[var(--duration-chrome-switch)] ease-[var(--ease-editorial)] md:block',
            chrome.useBottomSplitCapsule
              ? 'text-[#000096]'
              : isDark
                ? 'text-[#D8CEC4]'
                : 'text-[#5C4A42]',
          ].join(' ')}
        >
          <span>{activeMeta.indexLabel}</span>
          <span className="hidden lg:inline"> · {activeMeta.shortLabel}</span>
        </div>

        {/* Center: 4 Interactive Chapter Jump Dashes (+ Ch 2 Desktop Split-Seam Micro-Capsule) */}
        <nav
          aria-label="Story chapters"
          className={[
            'pointer-events-auto flex items-center gap-0.5 rounded-full transition-all duration-[var(--duration-chrome-switch)] ease-[var(--ease-editorial)]',
            chrome.useBottomSplitCapsule
              ? 'crumble-split-capsule px-3.5 py-0.5 shadow-[0_8px_24px_rgba(0,0,0,0.28)]'
              : 'px-1',
          ].join(' ')}
        >
          {CHAPTER_LIST.map((ch, idx) => {
            const isActive = chrome.activeChapter === ch;
            const meta = CHAPTER_META[ch];
            return (
              <button
                key={ch}
                ref={(el) => {
                  buttonRefs.current[idx] = el;
                }}
                type="button"
                aria-label={`Jump to Chapter ${ch}: ${meta.title}`}
                aria-current={isActive ? 'step' : undefined}
                onClick={() => onSelectChapter(ch)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className="group relative flex h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full focus-visible:outline-offset-0"
              >
                {/* Desktop hover/focus micro-label tooltip — sits cleanly below Ch 4 disclosure band */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-full border border-[#FBF8F3]/18 bg-[#00006B]/94 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.08em] text-[#FBF8F3] uppercase opacity-0 shadow-md backdrop-blur-md transition-opacity duration-180 group-hover:opacity-100 group-focus-visible:opacity-100 lg:block"
                >
                  {DASH_SHORT_LABELS[ch]}
                </span>

                <span
                  className={[
                    'block rounded-full transition-all duration-260 ease-[var(--ease-editorial)]',
                    isActive
                      ? `h-[3px] w-[34px] ${activeDashColor}`
                      : `h-[2.5px] w-[18px] group-hover:w-[24px] ${inactiveDashColor}`,
                  ].join(' ')}
                />
              </button>
            );
          })}
        </nav>

        {/* Right: SCROLL ↓ or Clickable TOP ↑ on Chapter 4 (Tablet/Desktop) */}
        <div className="hidden min-w-[180px] justify-end md:flex">
          {chrome.activeChapter === 4 ? (
            <button
              type="button"
              onClick={() => onSelectChapter(1)}
              className="pointer-events-auto crumble-pressable inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full px-3 font-mono text-[11px] font-medium tracking-[0.11em] text-[#FBF8F3] uppercase transition-colors hover:bg-[#FBF8F3]/12"
            >
              <span>Top</span>
              <ArrowUp className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                onSelectChapter(
                  Math.min(4, chrome.activeChapter + 1) as ChapterIndex
                )
              }
              className={[
                'pointer-events-auto inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full px-3 font-mono text-[11px] font-medium tracking-[0.11em] uppercase transition-colors duration-[var(--duration-chrome-switch)]',
                chrome.useBottomSplitCapsule || isDark
                  ? 'text-[#D8CEC4] hover:bg-[#FBF8F3]/10 hover:text-[#FBF8F3]'
                  : 'text-[#5C4A42] hover:bg-[#000096]/8 hover:text-[#000096]',
              ].join(' ')}
            >
              <span>Scroll</span>
              <ArrowDown className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
