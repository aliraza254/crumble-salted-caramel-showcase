import { useId, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import {
  AlertTriangle,
  ChevronDown,
  ExternalLink,
  Flame,
  Gift,
  MapPin,
  Truck,
} from 'lucide-react';
import { useBox } from '../../context/BoxContext';
import { ALLERGENS, OFFICIAL_LINKS, PAKISTAN_CITIES } from '../../data/catalog';
import { EDITORIAL_EASE } from '../../motion/presets';
import { PillButton } from '../ui/PillButton';

interface InfoAccordionProps {
  title: string;
  summaryTag: string;
  icon: React.ReactNode;
  defaultOpen?: boolean;
  reducedMotion: boolean;
  children: React.ReactNode;
}

function InfoAccordionCard({
  title,
  summaryTag,
  icon,
  defaultOpen = false,
  reducedMotion,
  children,
}: InfoAccordionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const btnId = useId();
  const panelId = useId();

  return (
    <div
      className={[
        'overflow-hidden rounded-[14px] border bg-white transition-colors duration-180',
        isOpen ? 'border-[#000096]/34' : 'border-[#000096]/14 hover:border-[#000096]/28',
      ].join(' ')}
    >
      <h3 className="m-0">
        <button
          id={btnId}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setIsOpen((v) => !v)}
          className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[#FAF4EA]/70"
        >
          <span className="flex min-w-0 items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FAF4EA] text-[#000096]">
              {icon}
            </span>
            <span className="min-w-0">
              <span className="block text-[14.5px] leading-snug font-semibold text-[#26130C]">
                {title}
              </span>
              <span
                className={[
                  'mt-0.5 block font-mono text-[10px] font-medium tracking-[0.09em] uppercase',
                  isOpen ? 'text-[#000096]' : 'text-[#5C4A42]',
                ].join(' ')}
              >
                {summaryTag}
              </span>
            </span>
          </span>
          <ChevronDown
            className={[
              'h-[18px] w-[18px] shrink-0 text-[#000096] transition-transform',
              reducedMotion ? 'duration-0' : 'duration-220 ease-[var(--ease-editorial)]',
              isOpen ? 'rotate-180' : 'rotate-0',
            ].join(' ')}
            strokeWidth={2}
            aria-hidden="true"
          />
        </button>
      </h3>

      <AnimatePresence initial={false}>
        {isOpen && (
          <m.div
            id={panelId}
            role="region"
            aria-labelledby={btnId}
            initial={reducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
            animate={reducedMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : { duration: 0.24, ease: EDITORIAL_EASE }
            }
            className="overflow-hidden"
          >
            <div className="border-t border-[#000096]/10 px-4 py-3.5 text-[14px] leading-[1.6] text-[#26130C]">
              {children}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ShippingTab({ reducedMotion }: { reducedMotion: boolean }) {
  const { setActiveTab } = useBox();

  return (
    <div className="space-y-5 p-5 sm:p-6">
      {/* 7-City Nationwide Pakistan Courier Strip */}
      <section
        aria-labelledby="ship-cities-heading"
        className="rounded-[16px] border border-[#000096]/14 bg-[#FAF4EA] p-4"
      >
        <div className="flex items-center gap-2 font-mono text-[10.5px] font-medium tracking-[0.1em] text-[#9A5A0E] uppercase">
          <MapPin className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
          <span id="ship-cities-heading">Nationwide Pakistan Courier · 3–7 Working Days</span>
        </div>

        <ul className="mt-3 flex flex-wrap gap-2" aria-label="7 Pakistani cities served">
          {PAKISTAN_CITIES.map((city) => (
            <li
              key={city}
              className="cursor-default rounded-full border border-[#000096]/18 bg-white px-3 py-1 text-[12.5px] font-medium text-[#000096]"
            >
              {city}
            </li>
          ))}
        </ul>
      </section>

      {/* Interactive Accordions */}
      <div className="space-y-3">
        <InfoAccordionCard
          title="Delivery & Dispatch Timelines"
          summaryTag="3–7 Working Days · Card Next Day"
          icon={<Truck className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />}
          defaultOpen
          reducedMotion={reducedMotion}
        >
          <ul className="space-y-2.5 text-[13.5px]">
            <li>
              <strong className="text-[#000096]">Nationwide Courier Window:</strong> Delivered across all 7 major cities in <strong>3–7 working days</strong>.
            </li>
            <li>
              <strong className="text-[#000096]">Card Payment Orders:</strong> Dispatched on the <strong>next working day</strong> after confirmation.
            </li>
            <li>
              <strong className="text-[#000096]">Bank Transfer Orders:</strong> Dispatched within <strong>1–2 working days</strong> upon payment verification.
            </li>
          </ul>
          <div className="mt-3.5 rounded-[10px] border border-[#000096]/14 bg-[#E3F0FF]/65 p-3">
            <p className="text-[12.5px] leading-relaxed text-[#26130C]">
              Ordering locally for fresh same-city delivery or pickup? Visit{' '}
              <a
                href={OFFICIAL_LINKS.localDelivery}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#000096] underline-offset-4 hover:underline"
              >
                <span>crumblelocal.com</span>
                <ExternalLink className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
              </a>
              .
            </p>
          </div>
        </InfoAccordionCard>

        <InfoAccordionCard
          title="Storage & Gooey Reheat Guide"
          summaryTag="Airtight Jar 10 Days · Microwave < 1 Min"
          icon={<Flame className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />}
          defaultOpen
          reducedMotion={reducedMotion}
        >
          <ul className="space-y-2.5 text-[13.5px]">
            <li>
              <strong className="text-[#000096]">Freshness Storage:</strong> Keep cookies sealed in an <strong>airtight jar for up to 10 days</strong> at room temperature.
            </li>
            <li>
              <strong className="text-[#000096]">Molten Center Reheat:</strong> Warm in a <strong>microwave for under 1 minute (&lt; 60 seconds)</strong> until the dark brownie dough softens and the salted caramel turns warm and gooey.
            </li>
          </ul>
        </InfoAccordionCard>

        <InfoAccordionCard
          title="Gifting & Gift Slip Policy"
          summaryTag="Remove Prices From Paying Slip"
          icon={<Gift className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />}
          defaultOpen={false}
          reducedMotion={reducedMotion}
        >
          <p className="text-[13.5px]">
            Sending a cookie box as a gift? Check <strong>“Is this a gift?”</strong> inside Chapter 2 or the Box Builder tab — all prices will be removed from the paying slip. For large gifting inquiries, reach out to{' '}
            <a
              href={`mailto:${OFFICIAL_LINKS.email}`}
              className="font-semibold text-[#000096] underline-offset-4 hover:underline"
            >
              {OFFICIAL_LINKS.email}
            </a>
            .
          </p>
        </InfoAccordionCard>
      </div>

      {/* Permanent, Non-Collapsible Warm-Amber Allergen Notice (WCAG AAA 10.8:1) */}
      <aside
        role="note"
        aria-label="Allergen Notice"
        className="rounded-[14px] border-[1.5px] border-[#E2B57B] bg-[#FFF4E5] p-4 text-[#7A3409]"
      >
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-[18px] w-[18px] shrink-0 text-[#7A3409]" strokeWidth={2} aria-hidden="true" />
          <h4 className="text-[14px] font-bold text-[#7A3409]">
            Allergen Notice — Shared Bakery Equipment
          </h4>
        </div>
        <p className="mt-2 text-[13.5px] leading-[1.55] text-[#7A3409]">
          Contains or is processed on shared equipment with{' '}
          <strong>dairy, soy, eggs, wheat, walnuts, peanuts, and hazelnuts</strong>. Cookies are{' '}
          <strong>not allergy-free</strong>.
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {ALLERGENS.map((allergen) => (
            <span
              key={allergen}
              className="rounded-[6px] border border-[#E2B57B] bg-white/75 px-2 py-0.5 font-mono text-[10px] font-medium text-[#7A3409] uppercase"
            >
              {allergen}
            </span>
          ))}
        </div>
      </aside>

      <div className="pt-1">
        <PillButton
          variant="cobalt-outline"
          size="md"
          fullWidth
          onClick={() => setActiveTab('box')}
        >
          Return to Box Builder
        </PillButton>
      </div>
    </div>
  );
}
