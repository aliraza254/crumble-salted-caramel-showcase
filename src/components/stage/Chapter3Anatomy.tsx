import React, { useState } from 'react';
import { ANATOMY_ITEMS } from '../../data/catalog';

export interface Chapter3Refs {
  headerRef: React.RefObject<HTMLDivElement | null>;
  svgLineRefs: React.MutableRefObject<Array<SVGPolylineElement | null>>;
  dotRefs: React.MutableRefObject<Array<HTMLDivElement | null>>;
  cardRefs: React.MutableRefObject<Array<HTMLButtonElement | null>>;
  mobileGridRef: React.RefObject<HTMLDivElement | null>;
  mobilePinRef: React.RefObject<HTMLDivElement | null>;
}

export interface Chapter3AnatomyProps {
  isDesktop: boolean;
  isTablet: boolean;
  viewportWidth: number;
  staticMode?: boolean;
  refs?: Chapter3Refs;
  isInteractive: boolean;
}

export function Chapter3Anatomy({
  isDesktop,
  isTablet,
  viewportWidth,
  staticMode = false,
  refs,
  isInteractive,
}: Chapter3AnatomyProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [compactActiveId, setCompactActiveId] = useState<string>('04');

  const activeDesktopId = hoveredId ?? pinnedId;
  const compactActiveItem =
    ANATOMY_ITEMS.find((item) => item.id === compactActiveId) ?? ANATOMY_ITEMS[3];

  // Desktop (>= 1024px) exact card edge math so SVG polylines kiss frosted cards pixel-accurately
  const cardWidthPx = viewportWidth >= 1440 ? 276 : 244;
  const outerPadPx = viewportWidth >= 1440 ? 40 : 32;
  const safeW = Math.max(viewportWidth, 1024);
  const leftCardEdgePct = Math.min(28, ((outerPadPx + cardWidthPx) / safeW) * 100);
  const rightCardEdgePct = 100 - leftCardEdgePct;

  const leftItems = ANATOMY_ITEMS.filter((i) => i.side === 'left');
  const rightItems = ANATOMY_ITEMS.filter((i) => i.side === 'right');

  return (
    <div
      data-surface-polarity="dark"
      className={
        staticMode
          ? 'relative mx-auto w-full max-w-[1360px] px-5 py-16 md:px-7 lg:px-10'
          : 'relative h-full w-full'
      }
    >
      {/* Upper Header Band */}
      <div
        ref={refs?.headerRef}
        style={staticMode ? undefined : { opacity: 0, transform: 'translate3d(0, 16px, 0)' }}
        className={
          staticMode
            ? 'mx-auto max-w-[560px] text-center'
            : 'pointer-events-none absolute inset-x-0 top-[68px] z-[30] px-5 text-center md:top-[84px]'
        }
      >
        <p className="font-mono text-[10.5px] font-medium tracking-[0.12em] text-[#FFB74A] uppercase sm:text-[11px]">
          03 / Ingredient Anatomy
        </p>
        <h2
          className="mt-1 font-serif leading-[0.95] tracking-[-0.02em] text-[#FBF8F3]"
          style={{ fontSize: 'var(--text-display-chapter)' }}
        >
          What Goes <span className="italic text-[#FFB74A]">Inside</span>
        </h2>
      </div>

      {/* DESKTOP (>= 1024px): 6 Animated SVG Leader Lines + Round Anchor Dots + Flanking Frosted Tags */}
      {isDesktop && !staticMode && (
        <>
          <svg
            data-el="ch3-leader-svg"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[32] h-full w-full"
          >
            {ANATOMY_ITEMS.map((item, idx) => {
              const startX = item.side === 'left' ? leftCardEdgePct : rightCardEdgePct;
              const startY = item.desktopCoords.tagY;
              const elbowX =
                item.side === 'left'
                  ? Math.max(startX + 4.5, item.desktopCoords.elbowX)
                  : Math.min(startX - 4.5, item.desktopCoords.elbowX);
              const elbowY = item.desktopCoords.elbowY;
              const dotX = item.desktopCoords.dotX;
              const dotY = item.desktopCoords.dotY;

              const isHighlighted = activeDesktopId === item.id;
              const isDimmed = activeDesktopId !== null && !isHighlighted;
              const points = `${dotX},${dotY} ${elbowX},${elbowY} ${startX},${startY}`;

              return (
                <polyline
                  key={item.id}
                  ref={(el) => {
                    if (refs) refs.svgLineRefs.current[idx] = el;
                  }}
                  points={points}
                  fill="none"
                  pathLength={100}
                  strokeDasharray={100}
                  strokeDashoffset={100}
                  vectorEffect="non-scaling-stroke"
                  stroke={isHighlighted ? '#FFB74A' : 'rgba(251, 248, 243, 0.48)'}
                  strokeWidth={isHighlighted ? 1.85 : 1.15}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    opacity: isDimmed ? 0.36 : 1,
                    transition:
                      'stroke 200ms var(--ease-editorial), stroke-width 200ms var(--ease-editorial), opacity 200ms var(--ease-editorial)',
                  }}
                />
              );
            })}
          </svg>

          {/* Mathematically Round Concentric Anchor Dots (z-32) */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[32]">
            {ANATOMY_ITEMS.map((item, idx) => {
              const isHighlighted = activeDesktopId === item.id;
              const isDimmed = activeDesktopId !== null && !isHighlighted;
              return (
                <div
                  key={item.id}
                  ref={(el) => {
                    if (refs) refs.dotRefs.current[idx] = el;
                  }}
                  style={{
                    left: `${item.desktopCoords.dotX}%`,
                    top: `${item.desktopCoords.dotY}%`,
                    opacity: 0,
                    transform: 'translate(-50%, -50%) scale(0)',
                  }}
                  className="absolute"
                >
                  <span
                    className={[
                      'flex h-5 w-5 items-center justify-center rounded-full transition-all duration-200 ease-[var(--ease-editorial)]',
                      isHighlighted
                        ? 'scale-125 bg-[#FFB74A]/34'
                        : isDimmed
                          ? 'opacity-40 bg-[#FFB74A]/18'
                          : 'bg-[#FFB74A]/24',
                    ].join(' ')}
                  >
                    <span className="h-2 w-2 rounded-full bg-[#FFB74A] shadow-[0_0_10px_rgba(255,183,74,0.85)]" />
                  </span>
                </div>
              );
            })}
          </div>

          {/* Left 3 Frosted Anatomy Tags */}
          {leftItems.map((item) => {
            const globalIdx = ANATOMY_ITEMS.findIndex((x) => x.id === item.id);
            const isHighlighted = activeDesktopId === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  if (refs) refs.cardRefs.current[globalIdx] = el;
                }}
                type="button"
                tabIndex={isInteractive ? 0 : -1}
                aria-pressed={pinnedId === item.id}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(item.id)}
                onBlur={() => setHoveredId(null)}
                onClick={() =>
                  setPinnedId((curr) => (curr === item.id ? null : item.id))
                }
                style={{
                  left: `${outerPadPx}px`,
                  top: `${item.desktopCoords.tagY}%`,
                  width: `${cardWidthPx}px`,
                  opacity: 0,
                  transform: 'translate3d(-14px, -50%, 0)',
                }}
                className={[
                  'crumble-glass-dark absolute z-[30] cursor-pointer px-4 py-3 text-left transition-colors duration-200 ease-[var(--ease-editorial)]',
                  isHighlighted
                    ? '!border-[#FFB74A]/75 !bg-[#FBF8F3]/15'
                    : 'hover:!border-[#FFB74A]/55 hover:!bg-[#FBF8F3]/13',
                ].join(' ')}
              >
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-[10.5px] font-medium text-[#FFB74A]">
                    {item.id}
                  </span>
                  <span className="text-[13.5px] leading-snug font-semibold text-[#FBF8F3]">
                    {item.title}
                  </span>
                </div>
                <p className="mt-1 text-[12px] leading-[1.45] text-[#D8CEC4]">
                  {item.descriptor}
                </p>
              </button>
            );
          })}

          {/* Right 3 Frosted Anatomy Tags */}
          {rightItems.map((item) => {
            const globalIdx = ANATOMY_ITEMS.findIndex((x) => x.id === item.id);
            const isHighlighted = activeDesktopId === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  if (refs) refs.cardRefs.current[globalIdx] = el;
                }}
                type="button"
                tabIndex={isInteractive ? 0 : -1}
                aria-pressed={pinnedId === item.id}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(item.id)}
                onBlur={() => setHoveredId(null)}
                onClick={() =>
                  setPinnedId((curr) => (curr === item.id ? null : item.id))
                }
                style={{
                  right: `${outerPadPx}px`,
                  top: `${item.desktopCoords.tagY}%`,
                  width: `${cardWidthPx}px`,
                  opacity: 0,
                  transform: 'translate3d(14px, -50%, 0)',
                }}
                className={[
                  'crumble-glass-dark absolute z-[30] cursor-pointer px-4 py-3 text-left transition-colors duration-200 ease-[var(--ease-editorial)]',
                  isHighlighted
                    ? '!border-[#FFB74A]/75 !bg-[#FBF8F3]/15'
                    : 'hover:!border-[#FFB74A]/55 hover:!bg-[#FBF8F3]/13',
                ].join(' ')}
              >
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-[10.5px] font-medium text-[#FFB74A]">
                    {item.id}
                  </span>
                  <span className="text-[13.5px] leading-snug font-semibold text-[#FBF8F3]">
                    {item.title}
                  </span>
                </div>
                <p className="mt-1 text-[12px] leading-[1.45] text-[#D8CEC4]">
                  {item.descriptor}
                </p>
              </button>
            );
          })}
        </>
      )}

      {/* MOBILE & PORTRAIT TABLET (< 1024px): Zero-Overlap Single Gliding #FFB74A Focal Pin + Clean Tap Grid */}
      {!isDesktop && !staticMode && (
        <>
          {/* Single Glowing Moving Focal Pin over unobstructed upper-middle cookie zone */}
          <div
            ref={refs?.mobilePinRef}
            aria-hidden="true"
            style={{ opacity: 0 }}
            className={[
              'pointer-events-none absolute inset-x-0 z-[32]',
              isTablet ? 'top-[19%] h-[36%]' : 'top-[15%] h-[34%]',
            ].join(' ')}
          >
            <div
              style={{
                left: `${compactActiveItem.mobilePin.x}%`,
                top: `${compactActiveItem.mobilePin.y}%`,
                transition: 'left 260ms var(--ease-editorial), top 260ms var(--ease-editorial)',
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FFB74A]/28 ring-1 ring-[#FFB74A]/65">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FFB74A] shadow-[0_0_12px_rgba(255,183,74,0.95)]" />
              </span>
            </div>
          </div>

          {/* Zero-Overlap Frosted Tap Grid: 2x3 on Mobile (<640px), 3x2 on Portrait Tablet (640-1023px) */}
          <div
            ref={refs?.mobileGridRef}
            style={{ opacity: 0, transform: 'translate3d(0, 14px, 0)' }}
            className="absolute inset-x-0 bottom-[62px] z-[30] mx-auto w-full max-w-[740px] px-4 sm:bottom-[72px] sm:px-7"
          >
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
              {ANATOMY_ITEMS.map((item) => {
                const isSelected = compactActiveId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    tabIndex={isInteractive ? 0 : -1}
                    aria-pressed={isSelected}
                    onClick={() => setCompactActiveId(item.id)}
                    className={[
                      'crumble-glass-dark crumble-pressable flex min-h-[70px] cursor-pointer flex-col justify-center px-3 py-2 text-left transition-colors duration-180 sm:min-h-[96px] sm:justify-start sm:p-3.5',
                      isSelected ? '!border-[#FFB74A]/80 !bg-[#FBF8F3]/15' : '',
                    ].join(' ')}
                  >
                    <div className="flex items-baseline gap-1.5">
                      <span
                        className={[
                          'font-mono text-[10px] font-semibold sm:text-[10.5px]',
                          isSelected ? 'text-[#FFB74A]' : 'text-[#D8CEC4]',
                        ].join(' ')}
                      >
                        {item.id}
                      </span>
                      <span className="text-[12px] leading-snug font-semibold text-[#FBF8F3] sm:text-[13px]">
                        {isTablet ? item.title : item.shortTitle}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-[1.4] text-[#D8CEC4] sm:text-[12px] sm:leading-[1.45]">
                      {isTablet ? item.descriptor : item.mobileDescriptor}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* STATIC MODE (Reduced-Motion Stacked Section) */}
      {staticMode && (
        <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ANATOMY_ITEMS.map((item) => (
            <div key={item.id} className="crumble-glass-dark p-4 text-left">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-[11px] font-medium text-[#FFB74A]">
                  {item.id}
                </span>
                <h3 className="text-[14.5px] font-semibold text-[#FBF8F3]">
                  {item.title}
                </h3>
              </div>
              <p className="mt-1.5 text-[13px] leading-[1.5] text-[#D8CEC4]">
                {item.descriptor}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
