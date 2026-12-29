import React from 'react';

interface GlintSpec {
  left: string;
  top: string;
  size: number;
  dur: string;
  delay: string;
  color: string;
  mobileShow: boolean;
}

const GLINTS: GlintSpec[] = [
  { left: '29%', top: '26%', size: 7, dur: '3.2s', delay: '-0.3s', color: '#FBF8F3', mobileShow: true },
  { left: '70%', top: '24%', size: 6, dur: '3.8s', delay: '-1.1s', color: '#FFB74A', mobileShow: true },
  { left: '34%', top: '38%', size: 5, dur: '2.9s', delay: '-1.9s', color: '#FBF8F3', mobileShow: false },
  { left: '66%', top: '39%', size: 6.5, dur: '4.1s', delay: '-2.5s', color: '#FBF8F3', mobileShow: true },
  { left: '27%', top: '46%', size: 5.5, dur: '3.5s', delay: '-3.2s', color: '#FFB74A', mobileShow: false },
  { left: '73%', top: '45%', size: 5, dur: '3.1s', delay: '-3.7s', color: '#FBF8F3', mobileShow: true },
];

export interface SeaSaltShimmerProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  isMobile: boolean;
}

/**
 * Chapter 4 Subtle Ambient Crystalline Sea-Salt Micro-Glints (ANIM-09)
 * Positioned strictly outside the central cookie face over Deep Royal Cobalt (#00006B),
 * echoing the real falling flaky white sea salt in vid-01-cookie-hero.mp4.
 */
export function SeaSaltShimmer({ containerRef, isMobile }: SeaSaltShimmerProps) {
  const activeGlints = isMobile ? GLINTS.filter((g) => g.mobileShow) : GLINTS;

  return (
    <div
      ref={containerRef}
      data-el="ch4-salt-shimmer"
      data-active="false"
      aria-hidden="true"
      style={{ opacity: 0 }}
      className="pointer-events-none fixed inset-0 z-[25]"
    >
      {activeGlints.map((g, idx) => (
        <svg
          key={idx}
          width={g.size * 2}
          height={g.size * 2}
          viewBox="0 0 16 16"
          style={
            {
              left: g.left,
              top: isMobile ? `calc(${g.top} - 6%)` : g.top,
              '--glint-dur': g.dur,
              '--glint-delay': g.delay,
            } as React.CSSProperties
          }
          className="salt-glint absolute -translate-x-1/2 -translate-y-1/2"
        >
          <path
            d="M8 1L9.5 6.5L15 8L9.5 9.5L8 15L6.5 9.5L1 8L6.5 6.5L8 1Z"
            fill={g.color}
          />
        </svg>
      ))}
    </div>
  );
}
