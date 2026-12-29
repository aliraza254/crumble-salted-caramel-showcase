import React from 'react';

export interface PillButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant: 'cobalt-solid' | 'amber-solid' | 'glass-dark' | 'cobalt-outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<PillButtonProps['variant'], string> = {
  'cobalt-solid':
    'bg-[#000096] text-[#FBF8F3] shadow-[var(--shadow-cta-cobalt)] hover:bg-[#00006B] disabled:bg-[#000096]/35 disabled:shadow-none',
  'amber-solid':
    'bg-[#FFB74A] text-[#26130C] shadow-[var(--shadow-cta-amber)] hover:bg-[#FFC56B] disabled:bg-[#FFB74A]/35 disabled:text-[#26130C]/55 disabled:shadow-none',
  'glass-dark':
    'bg-[#FBF8F3]/10 text-[#FBF8F3] border border-[#FBF8F3]/30 backdrop-blur-md hover:bg-[#FBF8F3]/18 hover:border-[#FBF8F3]/55 disabled:opacity-40',
  'cobalt-outline':
    'bg-transparent text-[#000096] border-[1.5px] border-[#000096]/32 hover:bg-[#000096]/6 hover:border-[#000096] disabled:opacity-40',
  ghost:
    'bg-transparent text-current hover:bg-current/8 disabled:opacity-40',
};

const SIZE_CLASSES: Record<NonNullable<PillButtonProps['size']>, string> = {
  sm: 'min-h-[42px] px-4 text-[13px] gap-2',
  md: 'min-h-[48px] px-6 text-[14px] gap-2.5',
  lg: 'min-h-[52px] px-7 text-[14px] gap-2.5',
};

export function PillButton({
  variant,
  size = 'md',
  leftIcon,
  rightIcon,
  fullWidth = false,
  className = '',
  children,
  type = 'button',
  ...rest
}: PillButtonProps) {
  return (
    <button
      type={type}
      data-focus-ring={variant === 'amber-solid' ? 'light' : undefined}
      className={[
        'crumble-hover-lift crumble-pressable inline-flex cursor-pointer items-center justify-center rounded-full font-semibold tracking-[0.01em] tabular-nums select-none disabled:cursor-not-allowed',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {leftIcon && <span className="inline-flex shrink-0 items-center">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span className="inline-flex shrink-0 items-center">{rightIcon}</span>}
    </button>
  );
}
