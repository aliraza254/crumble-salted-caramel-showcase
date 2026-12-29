import { useState } from 'react';
import { ArrowRight, Check, Layers, Plus, Star } from 'lucide-react';
import { useBox } from '../../context/BoxContext';
import {
  COOKIE_ASSORTMENTS,
  COOKIE_FLAVORS,
  formatPkr,
  MEDIA_ASSETS,
} from '../../data/catalog';

export function MenuTab() {
  const {
    packSize,
    selectedFlavorIds,
    addFlavor,
    loadAssortment,
    setActiveTab,
  } = useBox();

  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const featured = COOKIE_FLAVORS[0];
  const companions = COOKIE_FLAVORS.slice(1);

  const handleQuickAdd = (flavorId: string) => {
    const added = addFlavor(flavorId, { showToast: true });
    if (added) {
      setRecentlyAddedId(flavorId);
      window.setTimeout(() => {
        setRecentlyAddedId((curr) => (curr === flavorId ? null : curr));
      }, 680);
    }
  };

  return (
    <div className="space-y-6 p-5 sm:p-6">
      {/* Sticky Mini Box Progress Bar */}
      <div className="sticky top-0 z-10 -mx-1 flex items-center justify-between gap-3 rounded-full bg-[#000096] px-4 py-2.5 text-[#FBF8F3] shadow-[0_8px_22px_rgba(0,0,150,0.22)]">
        <div className="flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.06em] uppercase tabular-nums">
          <span className="h-2 w-2 rounded-full bg-[#FFB74A]" aria-hidden="true" />
          <span>
            Box of {packSize} · {selectedFlavorIds.length}/{packSize} Filled
          </span>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('box')}
          className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#FBF8F3]/14 px-3 py-1 text-[12px] font-semibold text-[#FBF8F3] transition-colors hover:bg-[#FFB74A] hover:text-[#26130C]"
        >
          <span>View Box</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Monthly Drop Spotlight */}
      <section aria-labelledby="menu-monthly-drop-heading">
        <div className="overflow-hidden rounded-[16px] border border-[#000096]/18 bg-[#FAF4EA]">
          <img
            src={MEDIA_ASSETS.boxFlatlay}
            alt="Crumble Monthly Drop Salted Caramel Brownie Cookie inside royal cobalt gift box"
            width={1600}
            height={900}
            loading="lazy"
            decoding="async"
            className="h-[155px] w-full object-cover object-center"
          />
          <div className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-[6px] bg-[#000096] px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.09em] text-[#FBF8F3] uppercase">
                Monthly Drop
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#9A5A0E] tabular-nums">
                <Star className="h-3.5 w-3.5 fill-[#9A5A0E] text-[#9A5A0E]" aria-hidden="true" />
                5.0 (3 reviews)
              </span>
            </div>

            <h3
              id="menu-monthly-drop-heading"
              className="mt-2 text-[19px] leading-snug font-bold text-[#000096]"
            >
              {featured.name}
            </h3>
            <p className="mt-1 text-[13.5px] leading-[1.55] text-[#5C4A42]">
              {featured.tastingNote}
            </p>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="font-mono text-[11.5px] font-medium text-[#9A5A0E] tabular-nums">
                Box of 4: {formatPkr(1950)} · Box of 8: {formatPkr(3750)}
              </div>
              <button
                type="button"
                onClick={() => handleQuickAdd(featured.id)}
                className="crumble-pressable inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-[#000096] px-4 text-[12.5px] font-semibold text-[#FBF8F3] transition-colors hover:bg-[#00006B]"
              >
                {recentlyAddedId === featured.id ? (
                  <>
                    <Check className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
                    <span>Added</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
                    <span>Add to Box</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 9 Verified Companion Flavors */}
      <section aria-labelledby="menu-flavors-heading" className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h3 id="menu-flavors-heading" className="text-[16px] font-bold text-[#000096]">
            Signature Cookie Lineup
          </h3>
          <span className="font-mono text-[10.5px] text-[#5C4A42] uppercase tabular-nums">
            Rs. 1,950 · Box of 4
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {companions.map((flavor) => {
            const justAdded = recentlyAddedId === flavor.id;
            return (
              <article
                key={flavor.id}
                className="crumble-card-hover flex flex-col justify-between rounded-[14px] border border-[#000096]/12 bg-white p-3.5 transition-all duration-180"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-semibold text-[#FBF8F3]"
                      style={{
                        backgroundColor: flavor.chipColor,
                        boxShadow: `inset 0 0 0 2px ${flavor.ringColor}`,
                      }}
                    >
                      {flavor.shortCode}
                    </span>
                    {flavor.badge === 'Best Seller' && (
                      <span className="rounded-[5px] bg-[#FFF4E5] px-2 py-0.5 font-mono text-[9.5px] font-medium tracking-[0.06em] text-[#9A5A0E] uppercase">
                        Best Seller
                      </span>
                    )}
                  </div>

                  <h4 className="mt-2.5 text-[14.5px] leading-snug font-semibold text-[#26130C]">
                    {flavor.name}
                  </h4>
                  <p className="mt-1 text-[12.5px] leading-[1.48] text-[#5C4A42]">
                    {flavor.tastingNote}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-[#000096]/8 pt-2.5">
                  <span className="font-mono text-[11px] font-medium text-[#9A5A0E] tabular-nums">
                    {formatPkr(flavor.boxOf4PricePkr)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQuickAdd(flavor.id)}
                    aria-label={`Add ${flavor.name} to Box`}
                    className="crumble-pressable inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-full border border-[#000096]/26 bg-[#FAF4EA] px-3 text-[12px] font-semibold text-[#000096] transition-colors hover:border-[#000096] hover:bg-[#000096] hover:text-[#FBF8F3]"
                  >
                    {justAdded ? (
                      <>
                        <Check className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
                        <span>Added</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
                        <span>Add</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3 Curated Verified Assortments */}
      <section aria-labelledby="menu-assortments-heading" className="space-y-3">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-[#000096]" strokeWidth={1.8} aria-hidden="true" />
          <h3 id="menu-assortments-heading" className="text-[16px] font-bold text-[#000096]">
            Curated Assortments
          </h3>
        </div>

        <div className="space-y-2.5">
          {COOKIE_ASSORTMENTS.map((box) => (
            <div
              key={box.id}
              className="rounded-[14px] border border-[#000096]/14 bg-[#FAF4EA] p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] font-medium tracking-[0.09em] text-[#9A5A0E] uppercase">
                    {box.tagline}
                  </p>
                  <h4 className="mt-0.5 text-[15.5px] font-bold text-[#000096]">
                    {box.name}
                  </h4>
                </div>
                <span className="font-mono text-[11.5px] font-medium text-[#5C4A42] tabular-nums">
                  {formatPkr(packSize === 8 ? box.boxOf8PricePkr : box.boxOf4PricePkr)}
                </span>
              </div>

              <p className="mt-1.5 text-[13px] leading-[1.5] text-[#5C4A42]">
                {box.description}
              </p>

              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => loadAssortment(box.id)}
                  className="crumble-pressable inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-[#000096] px-4 text-[12.5px] font-semibold text-[#FBF8F3] transition-colors hover:bg-[#00006B]"
                >
                  <span>Load into Box of {packSize}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
