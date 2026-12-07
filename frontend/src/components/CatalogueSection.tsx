import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  Download,
  Droplets,
  Eye,
  LayoutGrid,
  Leaf,
  List,
  MapPin,
  Maximize2,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { Plot } from "../types";
import {
  CATALOGUE_BY_PLOT,
  CATALOGUE_COLLECTIONS,
  ESTATE_HIGHLIGHTS,
  PRICING_FACTORS,
} from "../catalogueData";

interface CatalogueSectionProps {
  plots: Plot[];
  onSelectPlot: (plot: Plot) => void;
  onFilterCollection: (collection: string) => void;
}

const FACTOR_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  city: Eye,
  privacy: ShieldCheck,
  tea: Leaf,
  water: Droplets,
  corridor: MapPin,
  size: Maximize2,
  slope: TrendingUp,
};

const COLLECTION_PILL: Record<string, string> = {
  Signature: "bg-[#C69D3B]/15 text-[#7C5E14] border-[#C69D3B]/30",
  Premier: "bg-[#2F6B94]/15 text-[#1F4C6B] border-[#2F6B94]/30",
  Select: "bg-[#7BA674]/20 text-[#224A2D] border-[#7BA674]/35",
  "Estate Acre": "bg-[#8A2D26]/15 text-[#7A221C] border-[#8A2D26]/30",
  "Bungalow House": "bg-stone-200/80 text-stone-700 border-stone-300",
};

function formatSchedulePrice(priceKes: number, collection: string): string {
  if (!priceKes || priceKes <= 0) {
    return collection === "Bungalow House" ? "Reserved — Bungalow" : "Enquire";
  }
  return `KES ${priceKes.toLocaleString()}`;
}

export const CatalogueSection: React.FC<CatalogueSectionProps> = ({
  plots,
  onSelectPlot,
  onFilterCollection,
}) => {
  const [activeCollection, setActiveCollection] = useState<string>("All");
  const [viewMode, setViewMode] = useState<"cards" | "table">("table");

  const visiblePlots = useMemo(() => {
    const sorted = [...plots].sort((a, b) => a.plot_number - b.plot_number);
    if (activeCollection === "All") return sorted;
    return sorted.filter((p) => p.collection === activeCollection);
  }, [plots, activeCollection]);

  return (
    <section id="catalogue" className="bg-white py-20 border-t border-stone-200">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-16">
        {/* Official Estate Overview & 57 / 49 / 8 / 45 Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs uppercase tracking-[0.22em] text-[#8E6F24] font-semibold">
              Riversprings Properties Ltd · Selling Catalogue
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-normal text-[#123123]">
              A Gated, Master-Planned Community in the Hills of Limuru
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-stone-600">
              Treesongs is a 45-acre residential estate planned around tree-lined boulevards,
              landscaped green corridors and water features, set beside working tea farms. A
              gatehouse and a landscaped entrance boulevard lead to quiet internal roads, with
              generous half-acre and full-acre plots designed for private family homes.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="/Treesongs_Selling_Catalogue.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#123123] px-5 py-3 text-xs sm:text-sm font-semibold text-white shadow hover:bg-forest-800 transition"
              >
                <Download className="w-4 h-4 text-[#E5C15C]" />
                Download Official Selling Catalogue (PDF)
              </a>
              <span className="text-xs text-stone-500">
                Master Plan: L.Arch Gloria Maingi &amp; Arch Caleb Toroitich
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            {ESTATE_HIGHLIGHTS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-stone-200 bg-[#FBF9F4] p-6 text-center"
              >
                <p className="font-serif text-4xl sm:text-5xl font-normal text-[#123123]">
                  {stat.value}
                </p>
                <p className="mt-2 text-xs uppercase tracking-wider text-stone-600 font-medium">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* How Each Plot Is Priced (All 7 Official Criteria) */}
        <div className="space-y-6">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.22em] text-[#8E6F24] font-semibold">
              Transparent Valuation
            </p>
            <h3 className="mt-1 font-serif text-3xl sm:text-4xl font-normal text-[#123123]">
              How Each Plot Is Priced
            </h3>
            <p className="mt-2 text-sm text-stone-600">
              Plots are individually priced. No two positions in the estate are the same, so each
              price reflects seven site-specific attributes:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PRICING_FACTORS.map((factor) => {
              const Icon = FACTOR_ICON[factor.key] || MapPin;
              return (
                <div
                  key={factor.key}
                  className="rounded-2xl border border-stone-200 bg-[#F7F6F1] p-5 space-y-2"
                >
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#123123] text-[#E5C15C]">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h4 className="text-sm font-semibold text-[#123123]">{factor.title}</h4>
                  <p className="text-xs leading-relaxed text-stone-600">{factor.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Four Ways to Own + Bungalow House Plots */}
        <div id="collections" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#8E6F24] font-semibold">
                Collections &amp; Guide Prices
              </p>
              <h3 className="mt-1 font-serif text-3xl sm:text-4xl font-normal text-[#123123]">
                Ways to Own a Piece of Treesongs
              </h3>
            </div>
            <a
              href="#plots"
              className="text-xs font-semibold text-[#123123] hover:underline inline-flex items-center gap-1"
            >
              View on Interactive Master Plan <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="divide-y divide-stone-200 border-t border-b border-stone-200">
            {CATALOGUE_COLLECTIONS.map((col) => (
              <div
                key={col.id}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-center py-5 px-2 hover:bg-[#FBF9F4] transition"
              >
                <div className="md:col-span-3 flex items-center gap-2.5">
                  <span
                    className="h-3 w-3 rounded-sm shrink-0"
                    style={{ backgroundColor: col.swatch }}
                  />
                  <span className="font-semibold text-forest-950">{col.title}</span>
                </div>
                <div className="md:col-span-5 text-sm text-stone-600">{col.summary}</div>
                <div className="md:col-span-1 text-xs text-stone-500 md:text-right">
                  {col.count} plots
                </div>
                <div className="md:col-span-2 text-sm font-semibold text-[#123123] md:text-right">
                  {col.range}
                </div>
                <div className="md:col-span-1 md:text-right">
                  <a
                    href="#plots"
                    onClick={() => onFilterCollection(col.id)}
                    className="inline-flex items-center text-xs font-semibold text-[#8E6F24] hover:text-[#123123]"
                  >
                    Map
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Complete 57-Plot Official Price Schedule */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#8E6F24] font-semibold">
                Complete Inventory
              </p>
              <h3 className="mt-1 font-serif text-3xl sm:text-4xl font-normal text-[#123123]">
                Official Price Schedule (All 57 Plots)
              </h3>
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-stone-200 bg-[#F7F6F1] p-1">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === "table"
                    ? "bg-[#123123] text-white"
                    : "text-stone-600 hover:text-[#123123]"
                }`}
              >
                <List className="w-3.5 h-3.5" /> Schedule Table
              </button>
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === "cards"
                    ? "bg-[#123123] text-white"
                    : "text-stone-600 hover:text-[#123123]"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Plot Cards
              </button>
            </div>
          </div>

          {/* Collection Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "All", label: `All Plots (${plots.length || 57})` },
              ...CATALOGUE_COLLECTIONS.map((c) => ({
                id: c.id,
                label: `${c.title} (${c.count})`,
              })),
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCollection(tab.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeCollection === tab.id
                    ? "bg-[#123123] text-[#E5C15C]"
                    : "border border-stone-300 bg-white text-stone-700 hover:border-[#123123]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {viewMode === "table" ? (
            <div className="overflow-x-auto rounded-2xl border border-stone-200 shadow-sm">
              <table className="w-full min-w-[760px] border-collapse text-left text-xs sm:text-sm">
                <thead className="bg-[#123123] text-white text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4">Plot</th>
                    <th className="py-3.5 px-4">Size (sqm)</th>
                    <th className="py-3.5 px-4">Acres</th>
                    <th className="py-3.5 px-4">Collection</th>
                    <th className="py-3.5 px-4">Features</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Price (KES)</th>
                    <th className="py-3.5 px-4 text-right">KES / sqm</th>
                    <th className="py-3.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 bg-white">
                  {visiblePlots.map((plot) => {
                    const spec = CATALOGUE_BY_PLOT[plot.plot_number];
                    const perSqm =
                      plot.price_kes > 0 && plot.area_sqm > 0
                        ? Math.round(plot.price_kes / plot.area_sqm)
                        : 0;
                    const pill =
                      COLLECTION_PILL[plot.collection] || COLLECTION_PILL.Select;

                    return (
                      <tr
                        key={plot.plot_number}
                        className="hover:bg-[#FBF9F4] transition"
                      >
                        <td className="py-3 px-4 font-semibold text-[#123123]">
                          Plot {plot.plot_number}
                        </td>
                        <td className="py-3 px-4 text-stone-700">
                          {plot.area_sqm.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-stone-700">
                          {spec ? spec.acres : (plot.area_sqm / 4046.86).toFixed(2)}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${pill}`}
                          >
                            {plot.collection}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-stone-600 text-xs">{plot.features}</td>
                        <td className="py-3 px-4 text-xs font-medium text-stone-700">
                          {plot.status}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-[#123123]">
                          {formatSchedulePrice(plot.price_kes, plot.collection)}
                        </td>
                        <td className="py-3 px-4 text-right text-xs text-stone-500">
                          {perSqm > 0 ? `KES ${perSqm.toLocaleString()}` : "—"}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => onSelectPlot(plot)}
                            className="rounded-md bg-[#123123] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-forest-800 transition"
                          >
                            Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {visiblePlots.map((plot) => {
                const spec = CATALOGUE_BY_PLOT[plot.plot_number];
                const perSqm =
                  plot.price_kes > 0 && plot.area_sqm > 0
                    ? Math.round(plot.price_kes / plot.area_sqm)
                    : 0;
                const pill =
                  COLLECTION_PILL[plot.collection] || COLLECTION_PILL.Select;

                return (
                  <button
                    key={plot.plot_number}
                    type="button"
                    onClick={() => onSelectPlot(plot)}
                    className="rounded-2xl border border-stone-200 bg-white p-5 text-left hover:border-[#123123] hover:shadow-md transition flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-serif text-xl font-semibold text-[#123123]">
                          PLOT {plot.plot_number}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold ${pill}`}
                        >
                          {spec ? spec.size_label : plot.size_category}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500">
                        {plot.area_sqm.toLocaleString()} sqm ·{" "}
                        {spec ? `${spec.acres} acres` : ""} · {plot.status}
                      </p>
                      <p className="text-base font-bold text-[#123123] pt-1">
                        {plot.collection === "Bungalow House"
                          ? "Bungalow House Plot"
                          : formatSchedulePrice(plot.price_kes, plot.collection)}
                      </p>
                      <p className="text-xs text-stone-500">
                        {plot.collection === "Bungalow House"
                          ? "Enquire for house-and-land packages"
                          : perSqm > 0
                            ? `KES ${perSqm.toLocaleString()} per sqm`
                            : ""}
                      </p>
                    </div>
                    <p className="border-t border-stone-100 pt-2.5 text-xs text-stone-600">
                      {plot.features}
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          <p className="text-xs text-stone-500 leading-relaxed">
            Plots 1–9 are reserved for bungalow houses. Sizes, prices and features are indicative
            and subject to final survey, approvals and availability. This catalogue does not
            constitute an offer.
          </p>
        </div>
      </div>
    </section>
  );
};
