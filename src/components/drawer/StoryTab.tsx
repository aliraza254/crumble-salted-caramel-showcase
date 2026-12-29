import { ArrowRight, Clock, Mail, MapPin } from 'lucide-react';
import { useBox } from '../../context/BoxContext';
import { CRAFT_STEPS, MEDIA_ASSETS, OFFICIAL_LINKS, STORY_MILESTONES } from '../../data/catalog';
import { PillButton } from '../ui/PillButton';

export function StoryTab() {
  const { setActiveTab } = useBox();

  return (
    <div className="space-y-6 p-5 sm:p-6">
      {/* Dedicated Crumble Powder Sky (#E3F0FF) Editorial Homage Band */}
      <section
        aria-labelledby="story-homage-heading"
        className="rounded-[18px] border border-[#000096]/14 bg-[#E3F0FF] p-5"
      >
        <p className="font-mono text-[10.5px] font-medium tracking-[0.11em] text-[#000096] uppercase">
          Our Story · Pakistan
        </p>
        <h3
          id="story-homage-heading"
          className="mt-1.5 text-[23px] leading-[1.15] font-bold tracking-[-0.02em] text-[#000096]"
        >
          Spreading Happiness One Cookie at A Time
        </h3>

        <div className="my-4 overflow-hidden rounded-[14px] border border-[#000096]/12 bg-white">
          <img
            src={MEDIA_ASSETS.bakeryStack}
            alt="Tall stack of chunky Salted Caramel Brownie Cookies dripping warm molten caramel with flaky sea salt"
            width={1600}
            height={1200}
            loading="lazy"
            decoding="async"
            className="aspect-[4/3] w-full object-cover object-center"
          />
        </div>

        <p className="text-[14.5px] leading-[1.65] text-[#26130C]">
          What began as late-night small-batch cookie runs inside <strong>GIKI dorm rooms</strong> grew through word-of-mouth from a campus countertop display and home kitchen into Crumble’s first commercial bakery in <strong>Chaklala Scheme 3, Rawalpindi</strong> — and onward to Islamabad’s Arena Mall and cookie boxes shipped fresh across Pakistan.
        </p>
      </section>

      {/* 4-Step Fulfillment Craft Strip */}
      <section aria-label="Crumble baking craft" className="grid grid-cols-2 gap-2.5">
        {CRAFT_STEPS.map((item) => (
          <div
            key={item.code}
            className="rounded-[14px] border border-[#000096]/12 bg-[#FAF4EA] p-3.5"
          >
            <span className="font-mono text-[10.5px] font-semibold text-[#9A5A0E]">
              {item.code}
            </span>
            <p className="mt-1 text-[13.5px] font-semibold text-[#000096]">{item.label}</p>
            <p className="mt-0.5 text-[12px] leading-snug text-[#5C4A42]">{item.sub}</p>
          </div>
        ))}
      </section>

      {/* 4-Step Pakistani Origin Milestone Timeline */}
      <section
        aria-labelledby="story-timeline-heading"
        className="rounded-[16px] border border-[#000096]/14 bg-white p-5"
      >
        <h4
          id="story-timeline-heading"
          className="font-mono text-[11px] font-medium tracking-[0.11em] text-[#9A5A0E] uppercase"
        >
          Dorm Room to Flagship
        </h4>
        <ol className="mt-4 space-y-5 border-l border-[#000096]/20 pl-5">
          {STORY_MILESTONES.map((m) => (
            <li key={m.step} className="relative">
              <span
                aria-hidden="true"
                className="absolute top-1.5 -left-[24.5px] h-2.5 w-2.5 rounded-full border-2 border-white bg-[#000096]"
              />
              <p className="font-mono text-[10px] font-medium tracking-[0.09em] text-[#5C4A42] uppercase">
                {m.step} · {m.location}
              </p>
              <h5 className="mt-0.5 text-[15px] font-semibold text-[#000096]">{m.title}</h5>
              <p className="mt-1 text-[13.5px] leading-[1.55] text-[#5C4A42]">{m.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Flagship Outlet & Contact Card */}
      <section
        aria-labelledby="story-outlet-heading"
        className="rounded-[16px] border border-[#000096]/16 bg-[#FAF4EA] p-5"
      >
        <p className="font-mono text-[10.5px] font-medium tracking-[0.1em] text-[#9A5A0E] uppercase">
          Flagship Outlet & Inquiries
        </p>
        <h4 id="story-outlet-heading" className="mt-1 text-[17px] font-bold text-[#000096]">
          Arena Mall, Gulberg Greens, Islamabad
        </h4>

        <div className="mt-3.5 space-y-2.5 text-[13.5px] text-[#26130C]">
          <p className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#000096]" strokeWidth={1.8} aria-hidden="true" />
            <span>
              Arena Mall, Gulberg Greens, Islamabad · Original launch store at Chaklala Scheme 3, Rawalpindi
            </span>
          </p>
          <p className="flex items-center gap-2.5 tabular-nums">
            <Clock className="h-4 w-4 shrink-0 text-[#000096]" strokeWidth={1.8} aria-hidden="true" />
            <span>Mon–Sun · 12:00 PM – 11:30 PM</span>
          </p>
          <p className="flex items-center gap-2.5">
            <Mail className="h-4 w-4 shrink-0 text-[#000096]" strokeWidth={1.8} aria-hidden="true" />
            <a
              href={`mailto:${OFFICIAL_LINKS.email}`}
              className="font-medium text-[#000096] underline-offset-4 hover:underline"
            >
              {OFFICIAL_LINKS.email}
            </a>
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2.5 pt-1">
          <PillButton
            variant="cobalt-solid"
            size="sm"
            onClick={() => setActiveTab('box')}
          >
            Build Your Box
          </PillButton>
          <button
            type="button"
            onClick={() => setActiveTab('shipping')}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-[#000096] transition-colors hover:bg-[#000096]/8"
          >
            <span>View 7-City Nationwide Shipping</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
