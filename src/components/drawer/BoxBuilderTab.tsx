import { useMemo, useRef } from 'react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { ArrowRight, CheckCircle2, ExternalLink, Minus, Plus, RotateCcw, Sparkles, X } from 'lucide-react';
import { useBox } from '../../context/BoxContext';
import { COOKIE_FLAVORS, FLAVOR_MAP, formatPkr, MEDIA_ASSETS, OFFICIAL_LINKS } from '../../data/catalog';
import { EDITORIAL_EASE, MEDALLION_SPRING } from '../../motion/presets';
import { GiftSlipToggle } from '../ui/GiftSlipToggle';
import { PackSizeToggle } from '../ui/PackSizeToggle';
import { PillButton } from '../ui/PillButton';

export function BoxBuilderTab({ reducedMotion }: { reducedMotion: boolean }) {
  const {
    packSize,
    selectedFlavorIds,
    isGiftSlip,
    isConfirmationView,
    pricePkr,
    isFull,
    remainingSlots,
    setPackSize,
    toggleGiftSlip,
    addFlavor,
    removeLastFlavor,
    removeSlotAt,
    resetToMonthlyDrop,
    fillRemainingWithMonthlyDrop,
    submitConceptOrder,
    editConceptOrder,
    startFreshBox,
    setActiveTab,
  } = useBox();

  const flavorListRef = useRef<HTMLDivElement | null>(null);

  const flavorCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const id of selectedFlavorIds) {
      map[id] = (map[id] || 0) + 1;
    }
    return map;
  }, [selectedFlavorIds]);

  const groupedSummary = useMemo(() => {
    return Object.entries(flavorCounts)
      .map(([id, count]) => ({ flavor: FLAVOR_MAP[id], count }))
      .filter((item) => Boolean(item.flavor));
  }, [flavorCounts]);

  const scrollToPicker = () => {
    flavorListRef.current?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  // Simulated Concept Order Confirmation Preview State
  if (isConfirmationView) {
    return (
      <m.div
        key="concept-confirmation"
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
        animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={reducedMotion ? { duration: 0.1 } : { duration: 0.26, ease: EDITORIAL_EASE }}
        className="space-y-5 p-5 sm:p-6"
      >
        <div className="rounded-[18px] border border-[#000096]/18 bg-[#E3F0FF] p-5">
          <div className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#E2B57B] bg-[#FFF4E5] px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.09em] text-[#7A3409] uppercase">
            <Sparkles className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
            Portfolio Showcase Preview — No Payment Taken
          </div>

          <div className="mt-3.5 flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#000096]" strokeWidth={2} aria-hidden="true" />
            <div>
              <h3 className="text-[20px] leading-tight font-bold text-[#000096]">
                Concept Box Preview Ready
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#26130C]">
                This is an interactive design concept redesign for Crumble Pakistan. No real order is placed and no payment is processed.
              </p>
            </div>
          </div>
        </div>

        {/* Simulated Bakery Packing Slip */}
        <div className="rounded-[16px] border border-[#000096]/16 bg-[#FAF4EA] p-4 sm:p-5">
          <div className="flex items-center justify-between border-b border-[#000096]/12 pb-3">
            <div>
              <p className="font-mono text-[10.5px] font-medium tracking-[0.1em] text-[#9A5A0E] uppercase">
                Simulated Packing Slip
              </p>
              <p className="mt-0.5 text-[16px] font-bold text-[#000096]">
                Box of {packSize} · Custom Selection
              </p>
            </div>
            <span className="rounded-full bg-[#000096]/10 px-2.5 py-1 font-mono text-[11px] font-medium text-[#000096] tabular-nums">
              {selectedFlavorIds.length}/{packSize} cookies
            </span>
          </div>

          <ul className="mt-3.5 space-y-2.5">
            {groupedSummary.map(({ flavor, count }) => (
              <li
                key={flavor.id}
                className="flex items-center justify-between gap-3 text-[14px] text-[#26130C]"
              >
                <span className="flex items-center gap-2.5">
                  <span
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-medium text-[#FBF8F3]"
                    style={{ backgroundColor: flavor.chipColor }}
                  >
                    {flavor.shortCode}
                  </span>
                  <span className="font-medium">{flavor.name}</span>
                </span>
                <span className="font-mono text-[12px] font-medium text-[#5C4A42] tabular-nums">
                  ×{count}
                </span>
              </li>
            ))}
          </ul>

          {isGiftSlip && (
            <div className="mt-4 rounded-[10px] border border-dashed border-[#000096]/35 bg-white/80 px-3.5 py-2.5">
              <p className="font-mono text-[10.5px] font-medium tracking-[0.09em] text-[#000096] uppercase">
                Gift Slip Enabled — Prices Removed From Paying Slip
              </p>
              <p className="mt-0.5 text-[12px] text-[#5C4A42]">
                Recipient receives your curated box with zero price tags printed inside.
              </p>
            </div>
          )}

          <div className="mt-4 flex items-baseline justify-between border-t border-[#000096]/12 pt-3.5">
            <div>
              <p className="text-[12px] font-medium text-[#5C4A42]">
                {isGiftSlip ? 'Reference Total (Hidden on Slip)' : 'Reference Total'}
              </p>
              <p className="font-mono text-[10.5px] text-[#5C4A42]">
                Nationwide Pakistan courier · 3–7 working days
              </p>
            </div>
            <p className="font-mono text-[18px] font-bold text-[#000096] tabular-nums">
              {formatPkr(pricePkr)} PKR
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5">
          <a
            href={OFFICIAL_LINKS.productPage}
            target="_blank"
            rel="noopener noreferrer"
            className="crumble-hover-lift crumble-pressable flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#000096] px-6 text-[14px] font-semibold text-[#FBF8F3] shadow-[var(--shadow-cta-cobalt)] hover:bg-[#00006B]"
          >
            <span>Order Real Cookies at crumblepakistan.com</span>
            <ExternalLink className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </a>

          <div className="grid grid-cols-2 gap-2.5">
            <PillButton variant="cobalt-outline" size="md" onClick={editConceptOrder}>
              Edit Selection
            </PillButton>
            <PillButton
              variant="cobalt-outline"
              size="md"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={startFreshBox}
            >
              Start Fresh Box
            </PillButton>
          </div>
        </div>
      </m.div>
    );
  }

  return (
    <div className="flex flex-col">
      <div className="space-y-5 p-5 sm:p-6">
        {/* Hero Media Banner: IMG-02-BOX-FLATLAY */}
        <div className="relative overflow-hidden rounded-[16px] border border-[#000096]/12 bg-[#FAF4EA]">
          <img
            src={MEDIA_ASSETS.boxFlatlay}
            alt="Open royal cobalt Crumble bakery box holding four chunky artisanal cookies on warm cream limestone"
            width={1600}
            height={900}
            loading="lazy"
            decoding="async"
            className="aspect-video max-h-[195px] w-full object-cover object-center sm:max-h-[215px]"
          />
          <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[#000096] px-3 py-1 font-mono text-[10px] font-medium tracking-[0.1em] text-[#FBF8F3] uppercase shadow-md">
            Monthly Drop · 5.0★
          </div>
        </div>

        {/* Pack Size Segmented Control */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-[11px] font-medium tracking-[0.1em] text-[#5C4A42] uppercase">
              Choose Box Size
            </span>
            <span className="font-mono text-[11px] font-medium text-[#9A5A0E] uppercase">
              Save Rs. 150 on Box of 8
            </span>
          </div>
          <PackSizeToggle
            value={packSize}
            onChange={setPackSize}
            surface="light-drawer"
            layoutId="drawer-pack-pill"
            reducedMotion={reducedMotion}
          />
        </div>

        {/* Visual Cobalt Box Tray (4 or 8 Circular Cookie Medallions) */}
        <div className="rounded-[16px] border-[1.5px] border-[#000096]/22 bg-[#FAF4EA] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[10.5px] font-medium tracking-[0.11em] text-[#000096] uppercase">
                Your Cookie Box
              </p>
              <p className="mt-0.5 font-mono text-[11.5px] text-[#5C4A42] tabular-nums">
                {String(selectedFlavorIds.length).padStart(2, '0')} / {String(packSize).padStart(2, '0')} slots filled
              </p>
            </div>
            <button
              type="button"
              onClick={resetToMonthlyDrop}
              className="cursor-pointer rounded-full px-2.5 py-1 text-[12px] font-medium text-[#000096] underline-offset-4 transition-colors hover:bg-[#000096]/8 hover:underline"
            >
              Reset to Monthly Drop
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
            {Array.from({ length: packSize }).map((_, slotIdx) => {
              const flavorId = selectedFlavorIds[slotIdx];
              const flavor = flavorId ? FLAVOR_MAP[flavorId] : null;

              if (!flavor) {
                return (
                  <button
                    key={`empty-${slotIdx}`}
                    type="button"
                    onClick={scrollToPicker}
                    aria-label={`Empty cookie slot ${slotIdx + 1} — browse flavors below`}
                    className="flex min-h-[88px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[12px] border border-dashed border-[#000096]/34 bg-white/55 px-1 py-2 text-[#000096]/65 transition-colors hover:border-[#000096] hover:bg-white hover:text-[#000096]"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-dashed border-[#000096]/35">
                      <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[9.5px] uppercase">Empty</span>
                  </button>
                );
              }

              return (
                <AnimatePresence mode="wait" initial={false} key={`slot-${slotIdx}`}>
                  <m.button
                    key={`${slotIdx}-${flavor.id}`}
                    type="button"
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.76 }}
                    animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.72 }}
                    transition={reducedMotion ? { duration: 0 } : MEDALLION_SPRING}
                    onClick={() => removeSlotAt(slotIdx)}
                    aria-label={`Remove ${flavor.name} from slot ${slotIdx + 1}`}
                    className="crumble-circle-pressable group relative flex min-h-[88px] cursor-pointer flex-col items-center justify-start gap-1.5 rounded-[12px] border border-[#000096]/14 bg-white px-1 pt-2.5 pb-2 shadow-[0_2px_6px_rgba(38,19,12,0.05)] transition-colors hover:border-[#000096]/45 sm:px-1.5"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#FAF4EA] text-[#5C4A42] transition-colors group-hover:bg-[#000096] group-hover:text-[#FBF8F3]"
                    >
                      <X className="h-2.5 w-2.5" strokeWidth={2.5} />
                    </span>

                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono text-[10.5px] font-semibold text-[#FBF8F3] shadow-inner sm:h-10 sm:w-10 sm:text-[11px]"
                      style={{
                        backgroundColor: flavor.chipColor,
                        boxShadow: `inset 0 0 0 2.5px ${flavor.ringColor}`,
                      }}
                    >
                      {flavor.shortCode}
                    </span>

                    <span className="line-clamp-2 w-full text-center text-[9.5px] leading-[1.18] font-medium text-[#26130C] sm:text-[10.5px]">
                      {flavor.shortName}
                    </span>
                  </m.button>
                </AnimatePresence>
              );
            })}
          </div>

          {!isFull && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[#000096]/14 bg-white/80 px-3 py-2">
              <span className="text-[12px] text-[#5C4A42]">
                Add <strong className="text-[#000096]">{remainingSlots}</strong> more{' '}
                {remainingSlots === 1 ? 'cookie' : 'cookies'} to complete your box.
              </span>
              <button
                type="button"
                onClick={fillRemainingWithMonthlyDrop}
                className="cursor-pointer font-mono text-[10.5px] font-semibold text-[#000096] underline-offset-4 hover:underline"
              >
                Fill Remaining with Salted Caramel
              </button>
            </div>
          )}
        </div>

        {/* Parchment Gift Slip Card */}
        <GiftSlipToggle
          checked={isGiftSlip}
          onChange={toggleGiftSlip}
          variant="drawer-card"
          reducedMotion={reducedMotion}
        />

        {/* Quick-Add Flavor Picker (All 10 Verified Crumble Flavors) */}
        <div ref={flavorListRef} className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-semibold text-[#000096]">
              Customize Flavors (10 Baked Fresh)
            </h3>
            <button
              type="button"
              onClick={() => setActiveTab('menu')}
              className="inline-flex cursor-pointer items-center gap-1 text-[12px] font-medium text-[#000096] hover:underline"
            >
              <span>Assortments</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {isFull && (
            <p className="rounded-[10px] bg-[#FAF4EA] px-3 py-2 text-[12px] text-[#5C4A42]">
              Box full ({packSize}/{packSize}) — tap any cookie medallion above to swap flavors
              {packSize === 4 ? ', or switch to Box of 8.' : '.'}
            </p>
          )}

          <div className="space-y-2">
            {COOKIE_FLAVORS.map((flavor) => {
              const qty = flavorCounts[flavor.id] || 0;
              return (
                <div
                  key={flavor.id}
                  className={[
                    'flex items-center justify-between gap-3 rounded-[14px] border p-3 transition-colors',
                    qty > 0
                      ? 'border-[#000096]/26 bg-[#FAF4EA]/60'
                      : 'border-[#000096]/12 bg-white',
                  ].join(' ')}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono text-[10.5px] font-semibold text-[#FBF8F3]"
                      style={{
                        backgroundColor: flavor.chipColor,
                        boxShadow: `inset 0 0 0 2px ${flavor.ringColor}`,
                      }}
                    >
                      {flavor.shortCode}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="truncate text-[13.5px] font-semibold text-[#26130C]">
                          {flavor.name}
                        </p>
                        {flavor.badge === 'Monthly Drop' && (
                          <span className="rounded-[5px] bg-[#000096] px-1.5 py-0.5 font-mono text-[9px] font-medium tracking-[0.06em] text-[#FBF8F3] uppercase">
                            Monthly Drop
                          </span>
                        )}
                        {flavor.badge === 'Best Seller' && (
                          <span className="rounded-[5px] bg-[#FFF4E5] px-1.5 py-0.5 font-mono text-[9px] font-medium tracking-[0.06em] text-[#9A5A0E] uppercase">
                            Best Seller
                          </span>
                        )}
                      </div>
                      <p className="line-clamp-1 text-[12px] text-[#5C4A42]">
                        {flavor.tastingNote}
                      </p>
                    </div>
                  </div>

                  {/* Touch-safe Stepper */}
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      disabled={qty === 0}
                      onClick={() => removeLastFlavor(flavor.id)}
                      aria-label={`Remove one ${flavor.name}`}
                      className="crumble-circle-pressable flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#000096]/22 bg-white text-[#000096] transition-colors hover:border-[#000096] hover:bg-[#FAF4EA] disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <Minus className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                    </button>

                    <span className="w-5 text-center font-mono text-[13px] font-semibold text-[#26130C] tabular-nums">
                      {qty}
                    </span>

                    <button
                      type="button"
                      disabled={isFull}
                      onClick={() => addFlavor(flavor.id)}
                      aria-label={`Add one ${flavor.name}`}
                      className="crumble-circle-pressable flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#000096] text-[#FBF8F3] transition-colors hover:bg-[#00006B] disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sticky Bottom Concept Checkout Bar */}
      <div className="sticky bottom-0 z-10 border-t border-[#000096]/14 bg-white/95 px-5 py-3.5 backdrop-blur-md sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-medium tracking-[0.09em] text-[#5C4A42] uppercase">
              Box of {packSize} · Nationwide 3–7d
            </p>
            <p className="text-[19px] leading-tight font-bold text-[#000096] tabular-nums">
              {formatPkr(pricePkr)} <span className="font-mono text-[11px] font-medium">PKR</span>
            </p>
          </div>

          <PillButton
            variant="cobalt-solid"
            size="md"
            disabled={!isFull}
            onClick={submitConceptOrder}
            className="shrink-0"
          >
            {isFull
              ? 'Preview Concept Order'
              : `Add ${remainingSlots} More`}
          </PillButton>
        </div>
      </div>
    </div>
  );
}
