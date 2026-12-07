import { useCallback, useEffect, useMemo, useState } from "react";
import { Radio, AlertCircle } from "lucide-react";
import { fetchPlots, formatKES } from "./api";
import { ESTATE_MEDIA, applyFallback } from "./media";
import { InventoryStats, Plot, PlotFilters } from "./types";
import { MasterPlanMap } from "./components/MasterPlanMap";
import { PlotModal } from "./components/PlotModal";
import { PaymentCalculator } from "./components/PaymentCalculator";
import { EstateGallery } from "./components/EstateGallery";
import { AdminPortal } from "./components/AdminPortal";

const DEFAULT_FILTERS: PlotFilters = {
  status: "Any",
  collection: "Any",
  size: "Any",
  feature: "Any",
  min_price: "",
  max_price: "",
};

const COLLECTIONS = [
  {
    name: "Signature",
    summary: "Half-acre plots with the strongest combination of view, privacy and setting.",
    count: "13 plots",
    range: "KES 30M to 35M",
  },
  {
    name: "Premier",
    summary: "Well-placed half-acre plots with a clear advantage in position or outlook.",
    count: "11 plots",
    range: "KES 22M to 25M",
  },
  {
    name: "Select",
    summary: "The entry point to Treesongs, on the boulevard and inner roads.",
    count: "17 plots",
    range: "KES 17.5M to 20M",
  },
  {
    name: "Estate Acre",
    summary: "Full-acre plots, including the waterfront acres beside the ponds.",
    count: "7 plots",
    range: "KES 66M to 70M",
  },
  {
    name: "Bungalow House",
    summary: "Plots for bungalow houses, by the ponds and western edge.",
    count: "9 plots",
    range: "Enquire",
  },
];

const SETTINGS = [
  {
    title: "City view",
    text: "Eastern, open-outlook plots that look out beyond the estate.",
  },
  {
    title: "Privacy",
    text: "Perimeter and corner positions buffered by green strips and landscaped edges.",
  },
  {
    title: "Tea farms",
    text: "Western plots overlooking neighbouring tea estates: calm, green and open.",
  },
  {
    title: "Water",
    text: "Plots beside the estate ponds and seasonal stream.",
  },
  {
    title: "Green corridors",
    text: "Plots fronting the tree-lined boulevard and internal green pockets.",
  },
];

const BADGE_STYLE: Record<string, { bg: string; text: string; dot: string }> = {
  Available: { bg: "bg-emerald-50", text: "text-emerald-800", dot: "bg-emerald-500" },
  Booked: { bg: "bg-amber-50", text: "text-amber-800", dot: "bg-amber-500" },
  Reserved: { bg: "bg-yellow-50", text: "text-yellow-800", dot: "bg-yellow-500" },
  Sold: { bg: "bg-red-50", text: "text-red-800", dot: "bg-red-600" },
  "To be developed": { bg: "bg-sky-50", text: "text-sky-800", dot: "bg-sky-500" },
};

function formatFullKES(amount: number): string {
  if (!amount || amount <= 0) return "Enquire for pricing";
  return `KES ${amount.toLocaleString()}`;
}

export default function App() {
  const [allPlots, setAllPlots] = useState<Plot[]>([]);
  const [filteredPlots, setFilteredPlots] = useState<Plot[]>([]);
  const [stats, setStats] = useState<InventoryStats | null>(null);
  const [filters, setFilters] = useState<PlotFilters>(DEFAULT_FILTERS);
  const [selectedPlot, setSelectedPlot] = useState<Plot | null>(null);
  const [modalPrefill, setModalPrefill] = useState<string>("");
  const [hoveredPlotNumber, setHoveredPlotNumber] = useState<number | null>(null);
  const [liveConnected, setLiveConnected] = useState(false);
  const [liveNotice, setLiveNotice] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const urlParams = new URLSearchParams(window.location.search);
  const urlAdminToken = urlParams.get("admin_token");
  const [adminMode, setAdminMode] = useState(Boolean(urlAdminToken));

  const loadAllAndFiltered = useCallback(async () => {
    try {
      const [allRes, filtRes] = await Promise.all([
        fetchPlots(DEFAULT_FILTERS),
        fetchPlots(filters),
      ]);
      setAllPlots(allRes.plots);
      setFilteredPlots(filtRes.plots);
      setStats(allRes.stats);
      setApiError(null);
    } catch {
      setApiError(
        "Unable to load plots from the Go API (port 8080). Make sure Terminal 1 is running go run ./cmd/server/main.go."
      );
    }
  }, [filters]);

  useEffect(() => {
    loadAllAndFiltered();
  }, [loadAllAndFiltered]);

  useEffect(() => {
    const es = new EventSource("/api/events");
    es.onopen = () => setLiveConnected(true);
    es.onerror = () => setLiveConnected(false);
    es.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === "plot_updated") {
          const updated: Plot = msg.payload.plot;
          setAllPlots((prev) =>
            prev.map((p) => (p.plot_number === updated.plot_number ? updated : p))
          );
          if (msg.payload.stats) setStats(msg.payload.stats);
          setSelectedPlot((curr) =>
            curr && curr.plot_number === updated.plot_number ? updated : curr
          );
          setLiveNotice(`Live update: Plot ${updated.plot_number} is now ${updated.status}`);
          setTimeout(() => setLiveNotice(null), 5000);
          loadAllAndFiltered();
        }
      } catch {
        // Keep-alive frame
      }
    };
    return () => es.close();
  }, [loadAllAndFiltered]);

  const filteredSet = useMemo(
    () => new Set(filteredPlots.map((p) => p.plot_number)),
    [filteredPlots]
  );

  function openPlotModal(plot: Plot, prefill = "") {
    setModalPrefill(prefill);
    setSelectedPlot(plot);
  }

  if (adminMode) {
    return (
      <AdminPortal
        plots={allPlots}
        initialToken={urlAdminToken}
        onExit={() => {
          window.history.replaceState({}, "", "/");
          setAdminMode(false);
        }}
        onPlotsChanged={() => loadAllAndFiltered()}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white text-forest-950">
      {/* Sticky Deep Forest Navigation */}
      <header className="sticky top-0 z-40 bg-[#123123] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <a href="#" className="flex items-center gap-3">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 18h16M7 18V9m3.5 9V5m3.5 13V7m3.5 11v-7"
                stroke="#D4B76E"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            <span className="font-serif text-xl tracking-[0.2em] uppercase font-medium">
              Treesongs
            </span>
          </a>

          <div className="flex items-center gap-6 text-sm">
            <nav className="hidden md:flex items-center gap-7 text-white/85">
              <a href="#estate" className="hover:text-white transition">
                The estate
              </a>
              <a href="#plots" className="hover:text-white transition">
                Plots
              </a>
              <a href="#calculator" className="hover:text-white transition">
                Calculator
              </a>
              <a href="#gallery" className="hover:text-white transition">
                Gallery
              </a>
              <a href="#contact" className="hover:text-white transition">
                Contact
              </a>
            </nav>

            <span
              title={liveConnected ? "Live inventory sync active" : "Reconnecting..."}
              className="hidden lg:inline-flex items-center gap-1.5 text-[11px] text-emerald-200/80"
            >
              <Radio
                className={`w-3 h-3 ${liveConnected ? "text-emerald-400" : "text-amber-300"}`}
              />
              {liveConnected ? "Live" : "Syncing"}
            </span>

            <button
              onClick={() => setAdminMode(true)}
              className="rounded border border-white/30 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-white/10 transition"
            >
              Admin
            </button>
          </div>
        </div>
      </header>

      {liveNotice && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-[#123123] text-white px-4 py-3 text-xs font-medium shadow-2xl border border-[#D4B76E]/50">
          {liveNotice}
        </div>
      )}

      {/* Hero Section */}
      <section className="relative bg-[#123123] text-white overflow-hidden">
        <img
          src={ESTATE_MEDIA.hero.local}
          onError={(e) => applyFallback(e, ESTATE_MEDIA.hero.fallback)}
          alt={ESTATE_MEDIA.hero.alt}
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#123123]/70 via-[#123123]/65 to-[#123123]" />

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-24 sm:py-32">
          <p className="text-xs uppercase tracking-[0.26em] text-[#D4B76E]">
            Limuru Highlands · 45-Acre Gated Estate
          </p>
          <h1 className="mt-4 max-w-3xl font-serif text-5xl sm:text-7xl font-normal leading-[1.06]">
            Half-acre & full-acre plots beside Limuru's tea hills
          </h1>
          <p className="mt-5 max-w-xl text-base text-white/80 leading-relaxed">
            57 thoughtfully positioned residential plots surrounded by mature trees, estate ponds,
            quiet inner roads, and open highland views.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#plots"
              className="rounded bg-[#D9B146] px-6 py-3 text-sm font-semibold text-[#123123] hover:bg-[#E5C15C] transition"
            >
              Choose a plot
            </a>
            <a
              href="#calculator"
              className="rounded border border-white/30 px-5 py-3 text-sm font-medium text-white hover:bg-white/10 transition"
            >
              Payment calculator
            </a>
            <span className="text-sm text-white/85">
              <strong className="text-[#E5C15C]">{stats ? stats.available : 41}</strong> of{" "}
              {stats ? stats.total : 57} plots available · From{" "}
              {stats ? formatKES(stats.min_available_price) : "KES 17.5M"}
            </span>
          </div>
        </div>
      </section>

      {/* Dark Green Lifestyle & Settings Section */}
      <section id="estate" className="bg-[#123123] text-white pb-20 pt-6">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
          <h2 className="font-serif text-4xl sm:text-5xl font-normal leading-tight max-w-xl">
            Mornings in the tea, <br />
            evenings by the water
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 overflow-hidden rounded-sm">
              <img
                src={ESTATE_MEDIA.lifestyleMain.local}
                onError={(e) => applyFallback(e, ESTATE_MEDIA.lifestyleMain.fallback)}
                alt={ESTATE_MEDIA.lifestyleMain.alt}
                loading="lazy"
                className="w-full h-[360px] sm:h-[460px] object-cover"
              />
            </div>
            <div className="lg:col-span-5 grid grid-rows-2 gap-4">
              <div className="overflow-hidden rounded-sm">
                <img
                  src={ESTATE_MEDIA.lifestyleTopRight.local}
                  onError={(e) => applyFallback(e, ESTATE_MEDIA.lifestyleTopRight.fallback)}
                  alt={ESTATE_MEDIA.lifestyleTopRight.alt}
                  loading="lazy"
                  className="w-full h-[222px] object-cover"
                />
              </div>
              <div className="overflow-hidden rounded-sm">
                <img
                  src={ESTATE_MEDIA.lifestyleBottomRight.local}
                  onError={(e) => applyFallback(e, ESTATE_MEDIA.lifestyleBottomRight.fallback)}
                  alt={ESTATE_MEDIA.lifestyleBottomRight.alt}
                  loading="lazy"
                  className="w-full h-[222px] object-cover"
                />
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-sm">
            <img
              src={ESTATE_MEDIA.waterBanner.local}
              onError={(e) => applyFallback(e, ESTATE_MEDIA.waterBanner.fallback)}
              alt={ESTATE_MEDIA.waterBanner.alt}
              loading="lazy"
              className="w-full h-[280px] sm:h-[380px] object-cover"
            />
          </div>

          <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {SETTINGS.map((item) => (
              <div key={item.title} className="border-t border-white/25 pt-4 space-y-2">
                <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                <p className="text-xs leading-relaxed text-white/70">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Find Your Plot — Interactive Master Plan + Synchronized List */}
      <section id="plots" className="bg-white py-16 border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-serif text-4xl sm:text-5xl font-normal text-[#123123]">
              Find your plot
            </h2>
            <button
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="text-xs font-medium text-forest-800 hover:underline"
            >
              Reset all filters
            </button>
          </div>

          {apiError && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-800 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{apiError}</span>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-stone-600 mb-1">Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-xs"
              >
                <option value="Any">Any</option>
                <option value="Available">Available</option>
                <option value="Booked">Booked</option>
                <option value="Reserved">Reserved</option>
                <option value="Sold">Sold</option>
                <option value="To be developed">To be developed</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-stone-600 mb-1">
                Collection
              </label>
              <select
                value={filters.collection}
                onChange={(e) => setFilters({ ...filters, collection: e.target.value })}
                className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-xs"
              >
                <option value="Any">Any</option>
                <option value="Signature">Signature</option>
                <option value="Premier">Premier</option>
                <option value="Select">Select</option>
                <option value="Estate Acre">Estate Acre</option>
                <option value="Bungalow House">Bungalow House</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-stone-600 mb-1">Size</label>
              <select
                value={filters.size}
                onChange={(e) => setFilters({ ...filters, size: e.target.value })}
                className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-xs"
              >
                <option value="Any">Any</option>
                <option value="Half acre">Half acre</option>
                <option value="Larger / full acre">Larger / full acre</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-stone-600 mb-1">Feature</label>
              <select
                value={filters.feature}
                onChange={(e) => setFilters({ ...filters, feature: e.target.value })}
                className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-xs"
              >
                <option value="Any">Any</option>
                <option value="City view">City view</option>
                <option value="Privacy">Privacy</option>
                <option value="Tea farms">Tea farms</option>
                <option value="Water feature">Water feature</option>
                <option value="Green corridor">Green corridor</option>
                <option value="Quiet inner-road position">Quiet inner-road position</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-stone-600 mb-1">
                Min price (KES M)
              </label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={filters.min_price}
                onChange={(e) => setFilters({ ...filters, min_price: e.target.value })}
                className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-stone-600 mb-1">
                Max price (KES M)
              </label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={filters.max_price}
                onChange={(e) => setFilters({ ...filters, max_price: e.target.value })}
                className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
            <span className="font-medium text-stone-700">
              {filteredPlots.length} of {allPlots.length || 57} plots
            </span>

            {stats && (
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { label: "Available", count: stats.available, cls: BADGE_STYLE.Available },
                  { label: "Booked", count: stats.booked, cls: BADGE_STYLE.Booked },
                  { label: "Reserved", count: stats.reserved, cls: BADGE_STYLE.Reserved },
                  { label: "Sold", count: stats.sold, cls: BADGE_STYLE.Sold },
                  {
                    label: "To be developed",
                    count: stats.to_be_developed,
                    cls: BADGE_STYLE["To be developed"],
                  },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() =>
                      setFilters({
                        ...filters,
                        status: filters.status === item.label ? "Any" : item.label,
                      })
                    }
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${item.cls.bg} ${item.cls.text}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${item.cls.dot}`} />
                    {item.label} <span className="font-semibold">{item.count}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8">
              <MasterPlanMap
                allPlots={allPlots}
                filteredPlotNumbers={filteredSet}
                selectedPlot={selectedPlot}
                hoveredPlotNumber={hoveredPlotNumber}
                onHoverPlot={setHoveredPlotNumber}
                onSelectPlot={(p) => openPlotModal(p)}
              />
            </div>

            <div className="lg:col-span-4 h-[640px] overflow-y-auto space-y-3 pr-1">
              {filteredPlots.length === 0 ? (
                <div className="rounded-xl border border-stone-200 p-6 text-center text-sm text-stone-500">
                  No plots match the selected filters.
                </div>
              ) : (
                filteredPlots.map((plot) => {
                  const badge = BADGE_STYLE[plot.status] || BADGE_STYLE.Available;
                  const isHovered = hoveredPlotNumber === plot.plot_number;

                  return (
                    <button
                      key={plot.plot_number}
                      type="button"
                      onClick={() => openPlotModal(plot)}
                      onMouseEnter={() => setHoveredPlotNumber(plot.plot_number)}
                      onMouseLeave={() => setHoveredPlotNumber(null)}
                      className={`w-full text-left rounded-xl border p-4 transition ${
                        isHovered
                          ? "border-[#123123] bg-[#F7F6F1] shadow-sm"
                          : "border-stone-200 bg-white hover:border-stone-400"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-forest-950">
                          Plot {plot.plot_number}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${badge.bg} ${badge.text}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                          {plot.status}
                        </span>
                      </div>

                      <p className="mt-2 text-xs font-semibold text-stone-800">
                        {formatFullKES(plot.price_kes)}
                      </p>
                      <p className="mt-1 text-xs text-stone-500">
                        {plot.collection}, {plot.area_sqm.toLocaleString()} sqm
                      </p>
                      <p className="mt-1 text-[11px] text-stone-500">{plot.features}</p>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive M-Pesa & Kenyan Mortgage Payment Calculator */}
      <PaymentCalculator
        plots={allPlots}
        onEnquireWithPlan={(plot, summary) => openPlotModal(plot, summary)}
      />

      {/* Ways to Own a Piece of Treesongs */}
      <section id="collections" className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 className="font-serif text-4xl sm:text-5xl font-normal text-[#123123]">
            Ways to own a piece of Treesongs
          </h2>

          <div className="mt-10 divide-y divide-stone-200 border-t border-b border-stone-200">
            {COLLECTIONS.map((col) => (
              <a
                key={col.name}
                href="#plots"
                onClick={() => setFilters({ ...DEFAULT_FILTERS, collection: col.name })}
                className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-center py-5 px-2 hover:bg-[#F7F9F7] transition"
              >
                <div className="md:col-span-3 font-medium text-forest-950">{col.name}</div>
                <div className="md:col-span-5 text-sm text-stone-600">{col.summary}</div>
                <div className="md:col-span-2 text-xs text-stone-500 md:text-right">
                  {col.count}
                </div>
                <div className="md:col-span-2 text-sm font-semibold text-forest-950 md:text-right">
                  {col.range}
                </div>
              </a>
            ))}
          </div>

          <p className="mt-4 text-xs text-stone-500">
            Catalogue price ranges. The plot list above shows current prices and availability.
          </p>
        </div>
      </section>

      {/* Estate Architectural Showcase */}
      <section className="bg-white pb-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="overflow-hidden rounded-sm shadow-sm">
            <img
              src={ESTATE_MEDIA.architectureShowcase.local}
              onError={(e) => applyFallback(e, ESTATE_MEDIA.architectureShowcase.fallback)}
              alt={ESTATE_MEDIA.architectureShowcase.alt}
              loading="lazy"
              className="w-full h-[360px] sm:h-[520px] object-cover"
            />
          </div>
        </div>
      </section>

      <EstateGallery />

      {/* Closing CTA Banner */}
      <section id="contact" className="relative bg-[#123123] text-white overflow-hidden">
        <img
          src={ESTATE_MEDIA.closingBanner.local}
          onError={(e) => applyFallback(e, ESTATE_MEDIA.closingBanner.fallback)}
          alt={ESTATE_MEDIA.closingBanner.alt}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D2118]/90 via-[#0D2118]/45 to-transparent" />

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-28 sm:py-36 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h2 className="font-serif text-4xl sm:text-5xl font-normal">
              Secure your plot at Treesongs
            </h2>
            <p className="mt-3 max-w-md text-sm text-white/85 leading-relaxed">
              Choose a position and send an enquiry. Our sales team will guide you from there and
              arrange a site visit.
            </p>
          </div>
          <a
            href="#plots"
            className="inline-flex items-center justify-center rounded bg-[#D9B146] px-7 py-3.5 text-sm font-semibold text-[#123123] hover:bg-[#E5C15C] transition shrink-0"
          >
            Choose a plot
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0D2118] text-white/70 py-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <div>
            <p className="font-serif text-lg tracking-[0.18em] uppercase text-white">Treesongs</p>
            <p className="mt-1">Tigoni, Limuru · 45-Acre Master-Planned Estate</p>
          </div>
          <div className="flex items-center gap-5">
            <a href="#estate" className="hover:text-white">
              The estate
            </a>
            <a href="#plots" className="hover:text-white">
              Plots
            </a>
            <a href="#calculator" className="hover:text-white">
              Calculator
            </a>
            <a href="/sitemap.xml" className="hover:text-white">
              Sitemap
            </a>
            <button onClick={() => setAdminMode(true)} className="hover:text-white">
              Admin
            </button>
          </div>
        </div>
      </footer>

      <PlotModal
        plot={selectedPlot}
        initialMessage={modalPrefill}
        onClose={() => {
          setSelectedPlot(null);
          setModalPrefill("");
        }}
      />
    </div>
  );
}
