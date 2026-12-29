import { useEffect, useRef } from 'react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { ExternalLink, X } from 'lucide-react';
import { useBox } from '../../context/BoxContext';
import { OFFICIAL_LINKS } from '../../data/catalog';
import { DRAWER_SPRING, EDITORIAL_EASE, PILL_SPRING } from '../../motion/presets';
import type { DrawerTabId } from '../../types/crumble';
import { CrumbleWordmark } from '../ui/CrumbleWordmark';
import { BoxBuilderTab } from './BoxBuilderTab';
import { MenuTab } from './MenuTab';
import { ShippingTab } from './ShippingTab';
import { StoryTab } from './StoryTab';

const TABS: Array<{ id: DrawerTabId; label: string; shortLabel?: string; ariaLabel: string }> = [
  { id: 'box', label: 'Box Builder', ariaLabel: 'Box Builder' },
  { id: 'menu', label: 'Menu', ariaLabel: 'Menu and Assortments' },
  { id: 'story', label: 'Our Story', ariaLabel: 'Our Story and Outlets' },
  { id: 'shipping', label: 'Shipping & Care', shortLabel: 'Shipping', ariaLabel: 'Shipping, Care and Allergens' },
];

export interface SlideOverDrawerProps {
  isMobile: boolean;
  reducedMotion: boolean;
}

export function SlideOverDrawer({ isMobile, reducedMotion }: SlideOverDrawerProps) {
  const {
    isDrawerOpen,
    activeTab,
    packSize,
    selectedFlavorIds,
    closeDrawer,
    setActiveTab,
    triggerRef,
  } = useBox();

  const panelRef = useRef<HTMLElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const prevTabIdxRef = useRef<number>(0);

  const currentTabIdx = TABS.findIndex((t) => t.id === activeTab);
  const tabDirection = currentTabIdx >= prevTabIdxRef.current ? 1 : -1;

  useEffect(() => {
    prevTabIdxRef.current = currentTabIdx;
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  }, [activeTab, currentTabIdx]);

  // Strict keyboard Escape + Focus Trap + triggerRef Focus Restoration (preventScroll!)
  useEffect(() => {
    if (!isDrawerOpen) return;

    const prevTrigger = triggerRef.current;
    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    }, 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDrawer();
        return;
      }

      if (e.key === 'Tab' && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null || el.getBoundingClientRect().width > 0);

        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      if (prevTrigger && document.contains(prevTrigger)) {
        prevTrigger.focus({ preventScroll: true });
      }
    };
  }, [isDrawerOpen, closeDrawer, triggerRef]);

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = TABS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      tabRefs.current[nextIdx]?.focus();
      setActiveTab(TABS[nextIdx].id);
    }
  };

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div className="fixed inset-0 z-[50] flex items-end justify-end md:items-stretch">
          {/* Dimmed translucent scrim preserving frozen WebGL cookie beneath */}
          <m.div
            data-el="drawer-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.1 : 0.22 }}
            onClick={closeDrawer}
            aria-hidden="true"
            className="fixed inset-0 bg-[#0E0A1A]/58 backdrop-blur-[8px]"
          />

          {/* Slide-Over Sheet (540px Desktop / 480px Tablet right sheet; 94dvh Mobile bottom sheet) */}
          <m.aside
            ref={panelRef}
            data-el="drawer-panel"
            data-surface-polarity="light"
            role="dialog"
            aria-modal="true"
            aria-labelledby="crumble-drawer-title"
            initial={
              reducedMotion
                ? { opacity: 0 }
                : isMobile
                  ? { y: '100%' }
                  : { x: '100%' }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : isMobile
                  ? { y: 0 }
                  : { x: 0 }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : isMobile
                  ? { y: '100%' }
                  : { x: '100%' }
            }
            transition={
              reducedMotion
                ? { duration: 0.12 }
                : DRAWER_SPRING
            }
            className="relative z-[55] flex h-[94dvh] w-full flex-col overflow-hidden rounded-t-[22px] bg-white shadow-[var(--shadow-drawer)] md:h-[100dvh] md:w-[480px] md:rounded-t-none md:rounded-l-[24px] lg:w-[540px]"
          >
            {/* Mobile Grab Handle Pill */}
            <div className="flex justify-center bg-[#FAF4EA] pt-2.5 md:hidden" aria-hidden="true">
              <span className="h-1 w-9 rounded-full bg-[#000096]/22" />
            </div>

            {/* Sticky Drawer Header */}
            <div className="shrink-0 border-b border-[#000096]/14 bg-[#FAF4EA]">
              <div className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
                <div className="flex items-center gap-3">
                  <span className="text-[#000096]">
                    <CrumbleWordmark size="sm" asStatic />
                  </span>
                  <h2 id="crumble-drawer-title" className="sr-only">
                    Crumble Pakistan Concept — Box Builder, Menu, Our Story, and Shipping
                  </h2>
                  <span className="rounded-full border border-[#000096]/16 bg-white px-2.5 py-0.5 font-mono text-[10.5px] font-medium text-[#000096] tabular-nums">
                    Box of {packSize} · {selectedFlavorIds.length}/{packSize}
                  </span>
                </div>

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Close drawer"
                  className="crumble-circle-pressable flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full text-[#000096] transition-colors hover:bg-[#000096]/10"
                >
                  <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>

              {/* 4-Tab Bar with Spring Sliding Active Indicator (domAnimation compatible) */}
              <div
                role="tablist"
                aria-label="Crumble Explorer Tabs"
                className="relative grid grid-cols-4 px-2 sm:px-4"
              >
                <div className="pointer-events-none absolute right-2 bottom-0 left-2 sm:right-4 sm:left-4">
                  <m.span
                    data-el="drawer-tab-indicator"
                    aria-hidden="true"
                    initial={false}
                    animate={{ x: `${Math.max(0, currentTabIdx) * 100}%` }}
                    transition={reducedMotion ? { duration: 0 } : PILL_SPRING}
                    className="block h-[2.5px] w-1/4 px-2"
                  >
                    <span className="block h-full w-full rounded-t-full bg-[#000096]" />
                  </m.span>
                </div>

                {TABS.map((tab, idx) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      ref={(el) => {
                        tabRefs.current[idx] = el;
                      }}
                      id={`drawer-tab-${tab.id}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-controls={`drawer-panel-${tab.id}`}
                      aria-label={tab.ariaLabel}
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => setActiveTab(tab.id)}
                      onKeyDown={(e) => handleTabKeyDown(e, idx)}
                      className={[
                        'relative flex min-h-[44px] cursor-pointer items-center justify-center px-1 text-center text-[11.5px] font-semibold transition-colors duration-150 min-[420px]:text-[12px] sm:px-1.5 sm:text-[13px]',
                        isActive ? 'text-[#000096]' : 'text-[#5C4A42] hover:text-[#000096]',
                      ].join(' ')}
                    >
                      {tab.shortLabel ? (
                        <span className="whitespace-nowrap">
                          <span className="min-[480px]:hidden">{tab.shortLabel}</span>
                          <span className="hidden min-[480px]:inline">{tab.label}</span>
                        </span>
                      ) : (
                        <span className="whitespace-nowrap">{tab.label}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Tab Body */}
            <div
              ref={bodyRef}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-white"
            >
              <AnimatePresence mode="wait" initial={false}>
                <m.div
                  key={activeTab}
                  id={`drawer-panel-${activeTab}`}
                  role="tabpanel"
                  aria-labelledby={`drawer-tab-${activeTab}`}
                  initial={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: tabDirection * (isMobile ? 8 : 12) }
                  }
                  animate={reducedMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
                  exit={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: -tabDirection * (isMobile ? 6 : 8) }
                  }
                  transition={
                    reducedMotion
                      ? { duration: 0.08 }
                      : { duration: 0.2, ease: EDITORIAL_EASE }
                  }
                >
                  {activeTab === 'box' && <BoxBuilderTab reducedMotion={reducedMotion} />}
                  {activeTab === 'menu' && <MenuTab />}
                  {activeTab === 'story' && <StoryTab />}
                  {activeTab === 'shipping' && <ShippingTab reducedMotion={reducedMotion} />}
                </m.div>
              </AnimatePresence>
            </div>

            {/* Persistent Portfolio Disclosure Footer Strip (All 4 Tabs) */}
            <footer className="shrink-0 border-t border-[#000096]/14 bg-[#FAF4EA] px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="font-medium text-[#5C4A42]">
                  Unofficial Concept Redesign — Portfolio Showcase
                </span>
                <a
                  href={OFFICIAL_LINKS.homepage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#000096] underline-offset-4 hover:underline"
                >
                  <span>crumblepakistan.com</span>
                  <ExternalLink className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
                </a>
              </div>
            </footer>
          </m.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
