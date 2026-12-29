import { useId } from 'react';

export interface CrumbleWordmarkProps {
  size?: 'sm' | 'md';
  showDropTag?: boolean;
  dropTagColor?: string;
  onClick?: () => void;
  className?: string;
  asStatic?: boolean;
}

export function CrumbleWordmark({
  size = 'md',
  showDropTag = false,
  dropTagColor,
  onClick,
  className = '',
  asStatic = false,
}: CrumbleWordmarkProps) {
  const maskId = useId();
  const svgHeight = size === 'sm' ? 'h-[22px] w-auto' : 'h-[24px] sm:h-[27px] w-auto';

  const svgMarkup = (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <svg
        viewBox="0 0 156 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={svgHeight}
        aria-hidden={asStatic ? undefined : 'true'}
        role={asStatic ? 'img' : undefined}
        aria-label={asStatic ? 'crumble — Unofficial Concept Redesign' : undefined}
      >
        <defs>
          <mask id={maskId}>
            <rect x="0" y="0" width="156" height="36" fill="white" />
            {/* Crisp two-scallop bite cutout at upper-right (~35-68 deg) */}
            <circle cx="59.8" cy="12.6" r="4.6" fill="black" />
            <circle cx="62.2" cy="17.2" r="3.1" fill="black" />
            {/* 3 minimalist negative-space chocolate chip flecks */}
            <circle cx="47.2" cy="17.2" r="1.55" fill="black" />
            <circle cx="52.6" cy="23.4" r="1.75" fill="black" />
            <circle cx="46.8" cy="24.2" r="1.3" fill="black" />
          </mask>
        </defs>

        {/* c */}
        <path
          d="M 20.2 14.8 A 8.0 8.0 0 1 0 20.2 25.6"
          stroke="currentColor"
          strokeWidth="5.0"
          strokeLinecap="round"
        />

        {/* r */}
        <path
          d="M 27.6 13.0 V 28.0 M 27.6 18.2 C 28.4 13.8 31.6 12.4 35.6 13.0"
          stroke="currentColor"
          strokeWidth="5.0"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Original bitten-cookie "u" emblem */}
        <g className="crumble-cookie-u">
          <circle cx="51.2" cy="20.2" r="10.6" fill="currentColor" mask={`url(#${maskId})`} />
        </g>

        {/* m */}
        <path
          d="M 69.2 13.0 V 28.0 M 69.2 17.8 C 69.2 12.6 76.0 12.0 79.2 15.2 C 80.3 16.4 80.8 18.0 80.8 20.0 V 28.0 M 80.8 17.8 C 80.8 12.6 87.6 12.0 90.8 15.2 C 91.9 16.4 92.4 18.0 92.4 20.0 V 28.0"
          stroke="currentColor"
          strokeWidth="5.0"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* b */}
        <path
          d="M 102.6 5.4 V 28.0"
          stroke="currentColor"
          strokeWidth="5.0"
          strokeLinecap="round"
        />
        <circle
          cx="110.4"
          cy="20.2"
          r="7.7"
          stroke="currentColor"
          strokeWidth="5.0"
        />

        {/* l */}
        <path
          d="M 126.4 5.4 V 28.0"
          stroke="currentColor"
          strokeWidth="5.0"
          strokeLinecap="round"
        />

        {/* e */}
        <path
          d="M 135.8 20.0 H 151.4 C 151.4 15.2 147.8 12.2 143.4 12.2 C 138.6 12.2 135.2 15.6 135.2 20.2 C 135.2 24.9 138.6 28.3 143.8 28.3 C 147.0 28.3 149.4 27.1 150.9 25.2"
          stroke="currentColor"
          strokeWidth="5.0"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {showDropTag && (
        <span className="hidden sm:inline-flex items-center gap-3">
          <span
            aria-hidden="true"
            className="h-3.5 w-px bg-current opacity-30"
          />
          <span
            className="font-mono text-[10.5px] font-medium tracking-[0.11em] uppercase transition-colors duration-240"
            style={dropTagColor ? { color: dropTagColor } : undefined}
          >
            Monthly Drop
          </span>
        </span>
      )}
    </span>
  );

  if (asStatic || !onClick) {
    return svgMarkup;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Crumble Pakistan Concept — Return to top"
      className="crumble-wordmark-btn crumble-pressable inline-flex min-h-[44px] cursor-pointer items-center rounded-lg px-1 py-1 text-left transition-opacity duration-180 hover:opacity-85"
    >
      {svgMarkup}
    </button>
  );
}
