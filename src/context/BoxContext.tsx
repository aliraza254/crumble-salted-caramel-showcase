import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { COOKIE_ASSORTMENTS, FLAVOR_MAP, PACK_PRICES } from '../data/catalog';
import type { DrawerTabId, PackSize, StatusToastMessage, ToastAction } from '../types/crumble';

const DEFAULT_FLAVOR_ID = 'salted-caramel-brownie';
const VALID_TABS: ReadonlySet<string> = new Set(['box', 'menu', 'story', 'shipping']);

interface BoxContextValue {
  packSize: PackSize;
  selectedFlavorIds: string[];
  isGiftSlip: boolean;
  isConfirmationView: boolean;
  pricePkr: number;
  isFull: boolean;
  remainingSlots: number;
  isDrawerOpen: boolean;
  activeTab: DrawerTabId;
  lastNonBoxTab: DrawerTabId;
  toast: StatusToastMessage | null;
  liveAnnouncement: string;
  triggerRef: React.MutableRefObject<HTMLElement | null>;

  setPackSize: (nextSize: PackSize) => void;
  toggleGiftSlip: (next?: boolean) => void;
  addFlavor: (flavorId: string, opts?: { showToast?: boolean }) => boolean;
  removeLastFlavor: (flavorId: string) => void;
  removeSlotAt: (slotIndex: number) => void;
  resetToMonthlyDrop: () => void;
  fillRemainingWithMonthlyDrop: () => void;
  loadAssortment: (assortmentId: 'royal' | 'chocolate-lovers' | 'signature') => void;
  submitConceptOrder: () => void;
  editConceptOrder: () => void;
  startFreshBox: () => void;

  openDrawer: (tab: DrawerTabId, triggerEl?: HTMLElement | null) => void;
  closeDrawer: () => void;
  setActiveTab: (tab: DrawerTabId) => void;
  showToast: (text: string, action?: ToastAction, durationMs?: number) => void;
  dismissToast: () => void;
}

const BoxContext = createContext<BoxContextValue | null>(null);

function makeDefaultSlots(size: PackSize): string[] {
  return Array.from({ length: size }, () => DEFAULT_FLAVOR_ID);
}

function readInitialTab(): { open: boolean; tab: DrawerTabId; unknownPath: boolean } {
  if (typeof window === 'undefined') {
    return { open: false, tab: 'box', unknownPath: false };
  }
  const params = new URLSearchParams(window.location.search);
  const rawTab = params.get('tab');
  const pathname = window.location.pathname;
  const unknownPath = pathname !== '/' && pathname !== '/index.html' && pathname.length > 1;

  if (rawTab && VALID_TABS.has(rawTab)) {
    return { open: true, tab: rawTab as DrawerTabId, unknownPath };
  }
  return { open: false, tab: 'box', unknownPath };
}

export function BoxProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(() => readInitialTab(), []);

  const [packSize, setPackSizeState] = useState<PackSize>(4);
  const [selectedFlavorIds, setSelectedFlavorIds] = useState<string[]>(() => makeDefaultSlots(4));
  const [isGiftSlip, setIsGiftSlip] = useState<boolean>(false);
  const [isConfirmationView, setIsConfirmationView] = useState<boolean>(false);

  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(initial.open);
  const [activeTab, setActiveTabState] = useState<DrawerTabId>(initial.tab);
  const [lastNonBoxTab, setLastNonBoxTab] = useState<DrawerTabId>(
    initial.tab !== 'box' ? initial.tab : 'menu'
  );

  const [toast, setToast] = useState<StatusToastMessage | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');
  const triggerRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastIdRef = useRef<number>(1);

  const announce = useCallback((msg: string) => {
    setLiveAnnouncement('');
    window.setTimeout(() => setLiveAnnouncement(msg), 20);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (text: string, action?: ToastAction, durationMs = 3400) => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      const id = ++toastIdRef.current;
      setToast({ id, text, action });
      announce(text);
      toastTimerRef.current = window.setTimeout(() => {
        setToast((curr) => (curr && curr.id === id ? null : curr));
      }, durationMs);
    },
    [announce]
  );

  // Unknown path recovery (spa /* -> /) with polite toast
  useEffect(() => {
    if (initial.unknownPath && typeof window !== 'undefined') {
      const search = window.location.search || '';
      window.history.replaceState(null, '', `/${search}`);
      showToast('Redirected to Salted Caramel Brownie Showcase', undefined, 4000);
    }
  }, [initial.unknownPath, showToast]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const syncUrlTab = useCallback((open: boolean, tab: DrawerTabId) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (open) {
      url.searchParams.set('tab', tab);
    } else {
      url.searchParams.delete('tab');
    }
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  }, []);

  const openDrawer = useCallback(
    (tab: DrawerTabId, triggerEl?: HTMLElement | null) => {
      if (triggerEl) {
        triggerRef.current = triggerEl;
      } else if (document.activeElement instanceof HTMLElement) {
        triggerRef.current = document.activeElement;
      }
      setActiveTabState(tab);
      if (tab !== 'box') setLastNonBoxTab(tab);
      setIsDrawerOpen(true);
      syncUrlTab(true, tab);
    },
    [syncUrlTab]
  );

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
    syncUrlTab(false, activeTab);
  }, [activeTab, syncUrlTab]);

  const setActiveTab = useCallback(
    (tab: DrawerTabId) => {
      setActiveTabState(tab);
      if (tab !== 'box') setLastNonBoxTab(tab);
      if (isDrawerOpen) {
        syncUrlTab(true, tab);
      }
    },
    [isDrawerOpen, syncUrlTab]
  );

  const setPackSize = useCallback(
    (nextSize: PackSize) => {
      if (nextSize === packSize) return;
      setIsConfirmationView(false);
      setPackSizeState(nextSize);

      setSelectedFlavorIds((prev) => {
        if (nextSize === 8) {
          // If untouched default 4x Salted Caramel, upgrade cleanly to 8x Salted Caramel
          const isAllDefault4 =
            prev.length === 4 && prev.every((id) => id === DEFAULT_FLAVOR_ID);
          if (isAllDefault4) {
            announce('Switched to Box of 8 (Rs. 3,750)');
            return makeDefaultSlots(8);
          }
          announce('Switched to Box of 8 — 4 additional slots ready');
          return prev;
        }

        // Downgrade 8 -> 4 cleanly: preserve at least 1x Salted Caramel Brownie if present
        if (prev.length > 4) {
          let trimmed = prev.slice(0, 4);
          const hadDrop = prev.includes(DEFAULT_FLAVOR_ID);
          if (hadDrop && !trimmed.includes(DEFAULT_FLAVOR_ID)) {
            trimmed = [DEFAULT_FLAVOR_ID, ...trimmed.slice(0, 3)];
          }
          showToast('Trimmed to 4 cookies for Box of 4');
          return trimmed;
        }
        announce('Switched to Box of 4 (Rs. 1,950)');
        return prev;
      });
    },
    [packSize, announce, showToast]
  );

  const toggleGiftSlip = useCallback(
    (next?: boolean) => {
      setIsGiftSlip((prev) => {
        const resolved = typeof next === 'boolean' ? next : !prev;
        announce(
          resolved
            ? 'Gift Slip enabled — prices will be removed from the paying slip'
            : 'Gift Slip removed'
        );
        return resolved;
      });
    },
    [announce]
  );

  const addFlavor = useCallback(
    (flavorId: string, opts?: { showToast?: boolean }): boolean => {
      const flavor = FLAVOR_MAP[flavorId];
      if (!flavor) return false;

      if (selectedFlavorIds.length >= packSize) {
        if (opts?.showToast) {
          if (packSize === 4) {
            showToast(
              'Box of 4 is full — switch to Box of 8 or edit slots',
              {
                label: 'Switch to 8',
                onClick: () => {
                  setPackSizeState(8);
                  setSelectedFlavorIds((curr) => [...curr, flavorId]);
                  showToast(`Switched to Box of 8 & added ${flavor.shortName}`);
                },
              },
              4200
            );
          } else {
            showToast('Box of 8 is full — remove a slot in Box Builder', {
              label: 'View Box',
              onClick: () => setActiveTab('box'),
            });
          }
        }
        return false;
      }

      setIsConfirmationView(false);
      const nextCount = selectedFlavorIds.length + 1;
      setSelectedFlavorIds((prev) => [...prev, flavorId]);
      if (opts?.showToast) {
        showToast(`+1 ${flavor.shortName} added (${nextCount}/${packSize})`);
      } else {
        announce(`Added ${flavor.name} (${nextCount} of ${packSize} slots)`);
      }
      return true;
    },
    [selectedFlavorIds.length, packSize, showToast, setActiveTab, announce]
  );

  const removeLastFlavor = useCallback(
    (flavorId: string) => {
      setIsConfirmationView(false);
      setSelectedFlavorIds((prev) => {
        const idx = prev.lastIndexOf(flavorId);
        if (idx === -1) return prev;
        const copy = [...prev];
        copy.splice(idx, 1);
        const flavor = FLAVOR_MAP[flavorId];
        if (flavor) announce(`Removed ${flavor.name} from box`);
        return copy;
      });
    },
    [announce]
  );

  const removeSlotAt = useCallback(
    (slotIndex: number) => {
      setIsConfirmationView(false);
      setSelectedFlavorIds((prev) => {
        if (slotIndex < 0 || slotIndex >= prev.length) return prev;
        const removedId = prev[slotIndex];
        const copy = [...prev];
        copy.splice(slotIndex, 1);
        const flavor = FLAVOR_MAP[removedId];
        if (flavor) announce(`Removed ${flavor.name} from box`);
        return copy;
      });
    },
    [announce]
  );

  const resetToMonthlyDrop = useCallback(() => {
    setIsConfirmationView(false);
    setSelectedFlavorIds(makeDefaultSlots(packSize));
    showToast(`Reset to ${packSize}× Salted Caramel Brownie`);
  }, [packSize, showToast]);

  const fillRemainingWithMonthlyDrop = useCallback(() => {
    setIsConfirmationView(false);
    setSelectedFlavorIds((prev) => {
      const needed = Math.max(0, packSize - prev.length);
      if (needed === 0) return prev;
      return [...prev, ...Array.from({ length: needed }, () => DEFAULT_FLAVOR_ID)];
    });
    announce('Filled remaining slots with Salted Caramel Brownie Cookie');
  }, [packSize, announce]);

  const loadAssortment = useCallback(
    (assortmentId: 'royal' | 'chocolate-lovers' | 'signature') => {
      const assortment = COOKIE_ASSORTMENTS.find((a) => a.id === assortmentId);
      if (!assortment) return;
      setIsConfirmationView(false);
      const ids =
        packSize === 8
          ? [...assortment.defaultFlavorIdsBox8]
          : [...assortment.defaultFlavorIdsBox4];
      setSelectedFlavorIds(ids);
      showToast(`${assortment.name} loaded into Box of ${packSize}`, {
        label: 'View Box →',
        onClick: () => setActiveTab('box'),
      });
    },
    [packSize, showToast, setActiveTab]
  );

  const submitConceptOrder = useCallback(() => {
    if (selectedFlavorIds.length < packSize) return;
    setIsConfirmationView(true);
    announce('Concept box preview ready — portfolio showcase only, no payment taken');
  }, [selectedFlavorIds.length, packSize, announce]);

  const editConceptOrder = useCallback(() => {
    setIsConfirmationView(false);
  }, []);

  const startFreshBox = useCallback(() => {
    setPackSizeState(4);
    setSelectedFlavorIds(makeDefaultSlots(4));
    setIsGiftSlip(false);
    setIsConfirmationView(false);
    showToast('Fresh Box of 4 ready');
  }, [showToast]);

  const value = useMemo<BoxContextValue>(
    () => ({
      packSize,
      selectedFlavorIds,
      isGiftSlip,
      isConfirmationView,
      pricePkr: PACK_PRICES[packSize],
      isFull: selectedFlavorIds.length >= packSize,
      remainingSlots: Math.max(0, packSize - selectedFlavorIds.length),
      isDrawerOpen,
      activeTab,
      lastNonBoxTab,
      toast,
      liveAnnouncement,
      triggerRef,

      setPackSize,
      toggleGiftSlip,
      addFlavor,
      removeLastFlavor,
      removeSlotAt,
      resetToMonthlyDrop,
      fillRemainingWithMonthlyDrop,
      loadAssortment,
      submitConceptOrder,
      editConceptOrder,
      startFreshBox,

      openDrawer,
      closeDrawer,
      setActiveTab,
      showToast,
      dismissToast,
    }),
    [
      packSize,
      selectedFlavorIds,
      isGiftSlip,
      isConfirmationView,
      isDrawerOpen,
      activeTab,
      lastNonBoxTab,
      toast,
      liveAnnouncement,
      setPackSize,
      toggleGiftSlip,
      addFlavor,
      removeLastFlavor,
      removeSlotAt,
      resetToMonthlyDrop,
      fillRemainingWithMonthlyDrop,
      loadAssortment,
      submitConceptOrder,
      editConceptOrder,
      startFreshBox,
      openDrawer,
      closeDrawer,
      setActiveTab,
      showToast,
      dismissToast,
    ]
  );

  return <BoxContext.Provider value={value}>{children}</BoxContext.Provider>;
}

export function useBox() {
  const ctx = useContext(BoxContext);
  if (!ctx) throw new Error('useBox must be used inside BoxProvider');
  return ctx;
}
