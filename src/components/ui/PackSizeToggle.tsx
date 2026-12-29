import * as m from 'motion/react-m';
import { PILL_SPRING } from '../../motion/presets';
import { formatPkr, PACK_PRICES } from '../../data/catalog';
import type { PackSize } from '../../types/crumble';

export interface PackSizeToggleProps {
  value: PackSize;
  onChange: (size: PackSize) => void;
  surface: 'cobalt-stage' | 'light-drawer';
  layoutId: string;
  reducedMotion?: boolean;
  compact?: boolean;
}

const OPTIONS: PackSize[] = [4, 8];

export function PackSizeToggle({
  value,
  onChange,
  surface,
  reducedMotion = false,
  compact = false,
}: PackSizeToggleProps) {
  const isCobalt = surface === 'cobalt-stage';

  const handleKeyDown = (e: React.KeyboardEvent, option: PackSize) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      onChange(option === 4 ? 8 : 4);
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label="Select cookie box size"
      className={[
        'relative grid grid-cols-2 gap-1 rounded-full p-1',
        isCobalt
          ? 'border border-[#FBF8F3]/24 bg-[#FBF8F3]/10 backdrop-blur-md'
          : 'border border-[#000096]/16 bg-[#FAF4EA]',
      ].join(' ')}
    >
      {/* Spring-sliding active thumb compatible with LazyMotion domAnimation */}
      <m.span
        aria-hidden="true"
        initial={false}
        animate={{ x: value === 8 ? 'calc(100% + 4px)' : '0%' }}
        transition={reducedMotion ? { duration: 0 } : PILL_SPRING}
        className={[
          'pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-6px)] rounded-full',
          isCobalt
            ? 'bg-[#FBF8F3] shadow-[0_4px_14px_rgba(0,0,0,0.22)]'
            : 'bg-[#000096] shadow-[0_4px_14px_rgba(0,0,150,0.22)]',
        ].join(' ')}
      />

      {OPTIONS.map((size) => {
        const selected = value === size;
        return (
          <button
            key={size}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(size)}
            onKeyDown={(e) => handleKeyDown(e, size)}
            className={[
              'crumble-pressable relative z-10 flex cursor-pointer flex-col items-center justify-center rounded-full px-3 transition-colors duration-180 select-none',
              compact ? 'min-h-[44px] py-1.5' : 'min-h-[48px] py-2',
              selected
                ? isCobalt
                  ? 'text-[#000096]'
                  : 'text-[#FBF8F3]'
                : isCobalt
                  ? 'text-[#D8CEC4] hover:text-[#FBF8F3]'
                  : 'text-[#5C4A42] hover:text-[#000096]',
            ].join(' ')}
          >
            <span className="relative z-10 text-[12.5px] leading-tight font-semibold tracking-[0.01em] sm:text-[13px]">
              Box of {size}
            </span>
            <span
              className={[
                'relative z-10 font-mono text-[10.5px] leading-tight font-medium tabular-nums sm:text-[11px]',
                selected
                  ? isCobalt
                    ? 'text-[#9A5A0E]'
                    : 'text-[#FFB74A]'
                  : isCobalt
                    ? 'text-[#D8CEC4]/85'
                    : 'text-[#5C4A42]',
              ].join(' ')}
            >
              {formatPkr(PACK_PRICES[size])}
            </span>
          </button>
        );
      })}
    </div>
  );
}
