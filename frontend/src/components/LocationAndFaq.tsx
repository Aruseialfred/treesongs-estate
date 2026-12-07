import React, { useState } from "react";
import {
  MapPin,
  Car,
  ShieldCheck,
  Droplets,
  Zap,
  Wifi,
  ChevronDown,
  ExternalLink,
} from "lucide-react";

const DRIVE_TIMES = [
  { place: "Limuru Country Club & Golf", time: "8 mins", note: "Championship golf & dining" },
  { place: "Brackenhurst Conference & Trails", time: "10 mins", note: "Botanical forest & cafes" },
  { place: "Two Rivers & Village Market", time: "22 mins", note: "Via Redhill Link Road" },
  { place: "Westlands & UN Gigiri", time: "28 mins", note: "Direct bypass connectivity" },
];

const INFRASTRUCTURE = [
  {
    icon: ShieldCheck,
    title: "Gated Perimeter Security",
    detail: "Manned entrance boulevard, electric perimeter wall, and 24/7 patrol.",
  },
  {
    icon: Droplets,
    title: "Borehole & Estate Water",
    detail: "Dedicated borehole supply plus landscaped natural ponds and drainage.",
  },
  {
    icon: Zap,
    title: "Underground Power & Roads",
    detail: "Cabro-paved tree-lined internal roads with discreet utility corridors.",
  },
  {
    icon: Wifi,
    title: "Fibre-Ready Plots",
    detail: "High-speed fibre ducting provisioned to every residential parcel.",
  },
];

const FAQS = [
  {
    q: "What type of title deed do Treesongs plots carry?",
    a: "Each parcel comes with an individual clean title deed ready for transfer upon completion of payment, with full due diligence support for both cash and bank-financed buyers.",
  },
  {
    q: "Are there controlled development guidelines?",
    a: "Yes. Treesongs is a low-density controlled residential estate designed for single-family half-acre and full-acre homes (plus the dedicated bungalow cluster) to preserve greenery, privacy, and long-term property values.",
  },
  {
    q: "Can I pay in installments or through a Kenyan bank mortgage?",
    a: "Both options are supported. You can secure a plot with an initial reservation deposit and spread the balance over agreed developer milestones, or finance through partner Kenyan mortgage lenders.",
  },
  {
    q: "Are utilities already planned for each plot?",
    a: "Yes. Water reticulation, electricity provision, stormwater management, fibre ducting, and graded boulevard/inner roads are integrated into the estate master plan.",
  },
  {
    q: "How do I book a private site visit in Limuru?",
    a: "Click any available plot on the master plan to submit an enquiry, or tap the WhatsApp button at the bottom of the page. Our sales team coordinates private weekday and weekend viewings.",
  },
];

export const LocationAndFaq: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="location" className="bg-white py-20 border-t border-stone-200">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-16">
        {/* Location & Drive Times */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            <div>
              <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#8E6F24] font-semibold">
                <MapPin className="w-4 h-4" />
                Tigoni, Limuru Highlands
              </p>
              <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-normal text-[#123123]">
                Close to Nairobi, Worlds Apart
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-stone-600">
                Set in cool highland air beside Limuru's emerald tea farms, Treesongs offers
                seamless access to Westlands, Gigiri, and top international schools via the Redhill
                Link Road and Waiyaki Way.
              </p>
            </div>

            <div className="space-y-3">
              {DRIVE_TIMES.map((item) => (
                <div
                  key={item.place}
                  className="flex items-center justify-between gap-4 rounded-xl border border-stone-200 bg-[#FBF9F4] px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#123123]">{item.place}</p>
                    <p className="text-xs text-stone-500">{item.note}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#123123] px-3 py-1 text-xs font-semibold text-[#E5C15C] shrink-0">
                    <Car className="w-3.5 h-3.5" />
                    {item.time}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative lg:col-span-7 min-h-[380px] overflow-hidden rounded-2xl border border-stone-200 shadow-md bg-stone-100">
            <iframe
              title="Treesongs Estate Tigoni Limuru Location Map"
              src="https://www.openstreetmap.org/export/embed.html?bbox=36.6300%2C-1.1600%2C36.7150%2C-1.0950&layer=mapnik&marker=-1.1280%2C36.6712"
              className="h-full w-full min-h-[380px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <a
              href="https://www.google.com/maps/search/?api=1&query=Tigoni,+Limuru,+Kenya"
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-lg bg-[#123123] px-3.5 py-2 text-xs font-semibold text-white shadow-lg hover:bg-forest-800 transition"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#E5C15C]" />
              Open in Google Maps
            </a>
          </div>
        </div>

        {/* Estate Infrastructure Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {INFRASTRUCTURE.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-stone-200 bg-[#F7F6F1] p-5 space-y-2.5"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#123123] text-[#D9B146]">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-sm text-[#123123]">{item.title}</h3>
                <p className="text-xs leading-relaxed text-stone-600">{item.detail}</p>
              </div>
            );
          })}
        </div>

        {/* Buyer FAQ Accordion */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-4">
          <div className="lg:col-span-4">
            <p className="text-xs uppercase tracking-[0.22em] text-[#8E6F24] font-semibold">
              Buyer's Guide
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-[#123123]">
              Frequently Asked Questions
            </h2>
            <p className="mt-3 text-sm text-stone-600 leading-relaxed">
              Key details on ownership, infrastructure, and arranging your visit to Treesongs.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white overflow-hidden">
            {FAQS.map((faq, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#FBF9F4] transition"
                  >
                    <span className="font-medium text-sm text-[#123123]">{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-stone-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm leading-relaxed text-stone-600">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
