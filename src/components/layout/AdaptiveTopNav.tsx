import { ShoppingBag } from 'lucide-react';
import { useBox } from '../../context/BoxContext';
import type { ChromeBandState, DrawerTabId } from '../../types/crumble';
import { CrumbleWordmark } from '../ui/CrumbleWordmark';

export interface AdaptiveTopNavProps {
  chrome: ChromeBandState;
  onReturnTop: () => void;
  rightPaddingCompensation?: number;
}

const NAV_TABS: Array<{ id: DrawerTabId; label: string }> = [
  { id: 'menu', label: 'Menu' },
  { id: 'story', label: 'Our Story' },
  { id: 'shipping', label: 'Shipping' },
];

export function AdaptiveTopNav({
  chrome,
  onReturnTop,
  rightPaddingCompensation = 0,
}: AdaptiveTopNavProps) {
  const {
    packSize,
    selectedFlavorIds,
    isDrawerOpen,
    lastNonBoxTab,
    openDrawer,
  } = useBox();

  const leftDark = chrome.topLeftPolarity === 'dark';
  const rightDark = chrome.topRightPolarity === 'dark';
  const filledCount = selectedFlavorIds.length;

  return (
    <header
      aria-label="Primary navigation"
      style={
        rightPaddingCompensation > 0
          ? { paddingRight: `${rightPaddingCompensation}px` }
          : undefined
      }
      className="pointer-events-none fixed inset-x-0 top-0 z-[40]"
    >
      <div className="mx-auto flex h-[64px] w-full max-w-[1360px] items-center justify-between px-5 pt-[env(safe-area-inset-top)] md:h-[72px] md:px-7 lg:h-[76px] lg:px-10">
        {/* Left Quadrant: Original Bitten-Cookie Wordmark + Monthly Drop tag */}
        <div
          data-surface-polarity={chrome.topLeftPolarity}
          className={[
            'pointer-events-auto transition-colors duration-[var(--duration-chrome-switch)] ease-[var(--ease-editorial)]',
            leftDark ? 'text-[#FBF8F3]' : 'text-[#000096]',
          ].join(' ')}
        >
          <CrumbleWordmark
            size="md"
            showDropTag
            dropTagColor={leftDark ? '#FFB74A' : '#9A5A0E'}
            onClick={onReturnTop}
          />
        </div>

        {/* Right Quadrant: Nav triggers + Live Box Pill + Circular Menu Trigger */}
        <div
          data-surface-polarity={chrome.topRightPolarity}
          className="pointer-events-auto flex items-center gap-2 sm:gap-3"
        >
          {/* Desktop quick-access tab triggers */}
          <nav
            aria-label="Explore Crumble sections"
            className="mr-2 hidden items-center gap-1 lg:flex"
          >
            {NAV_TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={(e) => openDrawer(item.id, e.currentTarget)}
                className={[
                  'min-h-[40px] cursor-pointer rounded-full px-3.5 text-[13px] font-medium transition-colors duration-[var(--duration-chrome-switch)] ease-[var(--ease-editorial)]',
                  rightDark
                    ? 'text-[#D8CEC4] hover:bg-[#FBF8F3]/12 hover:text-[#FBF8F3]'
                    : 'text-[#5C4A42] hover:bg-[#000096]/8 hover:text-[#000096]',
                ].join(' ')}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Live Box Builder Pill CTA */}
          <button
            type="button"
            data-focus-ring={chrome.isCh4Finale ? 'light' : undefined}
            onClick={(e) => openDrawer('box', e.currentTarget)}
            aria-label={`Open Box Builder — ${filledCount} of ${packSize} cookies selected`}
            className={[
              'crumble-hover-lift crumble-pressable inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full px-4 text-[13px] font-semibold tracking-[0.01em] tabular-nums transition-all duration-[var(--duration-chrome-switch)] ease-[var(--ease-editorial)] sm:px-5',
              chrome.isCh4Finale
                ? 'bg-[#FFB74A] text-[#26130C] shadow-[var(--shadow-cta-amber)] hover:bg-[#FFC56B]'
                : rightDark
                  ? 'border border-[#FBF8F3]/32 bg-[#FBF8F3]/12 text-[#FBF8F3] backdrop-blur-md hover:border-[#FBF8F3]/60 hover:bg-[#FBF8F3]/20'
                  : 'bg-[#000096] text-[#FBF8F3] shadow-[var(--shadow-cta-cobalt)] hover:bg-[#00006B]',
            ].join(' ')}
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>Box</span>
            <span
              className={[
                'inline-flex h-5 min-w-[26px] items-center justify-center rounded-full px-1.5 font-mono text-[10.5px] font-medium',
                chrome.isCh4Finale
                  ? 'bg-[#26130C]/14 text-[#26130C]'
                  : rightDark
                    ? 'bg-[#FFB74A] text-[#26130C]'
                    : 'bg-[#FBF8F3]/18 text-[#FBF8F3]',
              ].join(' ')}
            >
              {filledCount}/{packSize}
            </span>
          </button>

          {/* Circular Menu & Story Drawer Trigger (44x44px touch target) */}
          <button
            type="button"
            aria-label="Open menu, flavors, story and shipping drawer"
            aria-expanded={isDrawerOpen}
            aria-haspopup="dialog"
            onClick={(e) => openDrawer(lastNonBoxTab, e.currentTarget)}
            className={[
              'crumble-circle-pressable inline-flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full border transition-all duration-[var(--duration-chrome-switch)] ease-[var(--ease-editorial)]',
              rightDark
                ? 'border-[#FBF8F3]/34 bg-[#FBF8F3]/8 text-[#FBF8F3] backdrop-blur-md hover:border-[#FBF8F3] hover:bg-[#FBF8F3]/16'
                : 'border-[#000096]/28 bg-transparent text-[#000096] hover:border-[#000096] hover:bg-[#000096]/8',
            ].join(' ')}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 5.5H15M3 9H15M3 12.5H11"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
