import React, { useId } from 'react';

export interface OvenSteamWispsProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  isMobile: boolean;
}

/**
 * Chapter 1 Whisper-Soft Warm Oven Heat Wisps (ANIM-05)
 * Sits cleanly above the cookie crown over Warm Studio Cream (#FAF4EA)
 * using pre-softened radial/linear gradient paths (no expensive live SVG blur on mobile).
 * Automatically fades out & pauses animations once scrolled past u > 26.
 */
export function OvenSteamWisps({ containerRef, isMobile }: OvenSteamWispsProps) {
  const gradA = useId();
  const gradB = useId();

  return (
    <div
      ref={containerRef}
      data-el="ch1-steam-layer"
      data-paused="false"
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-[21%] z-[25] flex justify-center md:top-[16%]"
    >
      <svg
        viewBox="0 0 240 130"
        fill="none"
        className={isMobile ? 'h-[86px] w-[156px]' : 'h-[126px] w-[236px]'}
      >
        <defs>
          <linearGradient id={gradA} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#D9B996" stopOpacity="0" />
            <stop offset="40%" stopColor="#D9B996" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#FAF4EA" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={gradB} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#C8A27C" stopOpacity="0" />
            <stop offset="45%" stopColor="#D9B996" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FAF4EA" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d="M 76 118 C 66 94, 88 74, 76 48 C 68 32, 74 18, 82 8"
          stroke={`url(#${gradA})`}
          strokeWidth="9"
          strokeLinecap="round"
          className="steam-wisp-1"
        />
        <path
          d="M 122 122 C 134 96, 110 72, 124 44 C 132 28, 126 16, 118 6"
          stroke={`url(#${gradB})`}
          strokeWidth="11"
          strokeLinecap="round"
          className="steam-wisp-2"
        />
        {!isMobile && (
          <path
            d="M 166 116 C 156 92, 176 70, 162 46 C 154 32, 160 20, 168 10"
            stroke={`url(#${gradA})`}
            strokeWidth="8.5"
            strokeLinecap="round"
            className="steam-wisp-3"
          />
        )}
      </svg>
    </div>
  );
}
