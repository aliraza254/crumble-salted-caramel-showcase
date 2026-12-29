import { Check, Gift } from 'lucide-react';
import { useId } from 'react';

export interface GiftSlipToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  variant: 'stage-pill' | 'drawer-card';
  reducedMotion?: boolean;
}

export function GiftSlipToggle({
  checked,
  onChange,
  variant,
  reducedMotion = false,
}: GiftSlipToggleProps) {
  const inputId = useId();

  if (variant === 'stage-pill') {
    return (
      <label
        htmlFor={inputId}
        className={[
          'crumble-pressable group flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-[12px] border px-3.5 py-2 transition-colors duration-180 select-none',
          checked
            ? 'border-[#FFB74A]/65 bg-[#FFB74A]/14 text-[#FBF8F3]'
            : 'border-[#FBF8F3]/22 bg-[#FBF8F3]/8 text-[#FBF8F3] hover:border-[#FBF8F3]/45',
        ].join(' ')}
      >
        <input
          id={inputId}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={[
            'flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border transition-all peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#FFB74A]',
            reducedMotion ? 'duration-0' : 'duration-180',
            checked
              ? 'border-[#FFB74A] bg-[#FFB74A] text-[#26130C]'
              : 'border-[#FBF8F3]/50 bg-transparent text-transparent',
          ].join(' ')}
        >
          <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
        </span>
        <span className="flex flex-col text-left">
          <span className="flex items-center gap-1.5 text-[12.5px] leading-snug font-medium text-[#FBF8F3]">
            <Gift className="h-3.5 w-3.5 text-[#FFB74A]" strokeWidth={1.75} aria-hidden="true" />
            <span>Gift Slip — remove prices from slip</span>
          </span>
        </span>
      </label>
    );
  }

  return (
    <label
      htmlFor={inputId}
      className={[
        'block cursor-pointer rounded-[14px] border-[1.5px] p-4 transition-colors duration-180 select-none',
        checked
          ? 'border-solid border-[#000096] bg-[#FAF4EA]'
          : 'border-dashed border-[#000096]/28 bg-[#FAF4EA] hover:border-[#000096]/55',
      ].join(' ')}
    >
      <div className="flex items-start gap-3.5">
        <input
          id={inputId}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={[
            'mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[6px] border-[1.5px] transition-all peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#000096]',
            reducedMotion ? 'duration-0' : 'duration-180',
            checked
              ? 'border-[#000096] bg-[#000096] text-[#FBF8F3]'
              : 'border-[#000096]/40 bg-white text-transparent',
          ].join(' ')}
        >
          <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#000096]">
              <Gift className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              Is this a gift?
            </span>
          </div>
          <p className="mt-1 text-[13px] leading-[1.5] text-[#5C4A42]">
            If checked, all prices will be removed from the paying slip.
          </p>
          {checked && (
            <div
              className={[
                'mt-2.5 inline-flex items-center gap-1.5 rounded-[6px] border border-[#000096]/28 bg-[#E3F0FF] px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.09em] text-[#000096] uppercase',
                reducedMotion ? '' : '-rotate-1 transition-transform duration-220',
              ].join(' ')}
            >
              Prices Hidden on Paying Slip
            </div>
          )}
        </div>
      </div>
    </label>
  );
}
