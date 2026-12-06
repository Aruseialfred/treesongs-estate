import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Trees,
  Waves,
  Eye,
  Shield,
  Leaf,
  Radio,
  ArrowDownRight,
  SlidersHorizontal,
  RotateCcw,
  Lock,
} from "lucide-react";
import { fetchPlots, formatKES } from "./api";
import { InventoryStats, Plot, PlotFilters } from "./types";
import { MasterPlanMap } from "./components/MasterPlanMap";
import { PlotModal } from "./components/PlotModal";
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
    summary: "Half-acre plots with the strongest combination of view, privacy, and setting.",
    range: "KES 30M to 35M",
    count: "13 plots",
  },
  {
    name: "Premier",
    summary: "Well-placed half-acre plots with a clear advantage in position or outlook.",
    range: "KES 22M to 25M",
    count: "11 plots",
  },
  {
    name: "Select",
    summary: "The entry point to Treesongs, on the landscaped boulevard and quiet inner roads.",
    range: "KES 17.5M to 20M",
    count: "17 plots",
  },
  {
    name: "Estate Acre",
    summary: "Full-acre plots, including the waterfront acres beside the estate ponds.",
    range: "KES 66M to 70M",
    count: "7 plots",
  },
  {
    name: "Bungalow House",
    summary: "Curated plots for bungalow residences by the ponds and western tea edge.",
    range: "Enquire",
    count: "9 plots",
  },
];

const SETTINGS = [
  {
    title: "City View",
    icon: Eye,
    text: "Eastern, open-outlook plots that look out over the green ridge toward Nairobi.",
  },
  {
    title: "Privacy",
    icon: Shield,
    text: "Perimeter and corner positions buffered by green strips and landscaped edges.",
  },
  {
    title: "Tea Farms",
    icon: Leaf,
    text: "Western plots overlooking neighbouring Limuru tea estates: calm, green, and open.",
  },
  {
    title: "Water",
    icon: Waves,
    text: "Tranquil parcels beside the estate ponds and natural seasonal stream.",
  },
  {
    title: "Green Corridors",
    icon: Trees,
    text: "Plots fronting the tree-lined entrance boulevard and internal landscaped pockets.",
  },
];

export default function App() {
  const [allPlots, setAllPlots] = useState<Plot[]>([]);
  const [filteredPlots, setFilteredPlots] = useState<Plot[]>([]);
  const [stats, setStats] = useState<InventoryStats | null>(null);
  const [filters, setFilters] = useState<PlotFilters>(DEFAULT_FILTERS);
  const [selectedPlot, setSelectedPlot] = useState<Plot | null>(null);
  const [liveConnected, setLiveConnected] = useState(false);
  const [liveNotice, setLiveNotice] = useState<string | null>(null);

  const urlParams = new URLSearchParams(window.location.search);
  const urlAdminToken = urlParams.get("admin_token");
  const [adminMode, setAdminMode] = useState(Boolean(urlAdminToken));

  const loadAllAndFiltered = useCallback(async () => {
    const [allRes, filtRes] = await Promise.all([
      fetchPlots(DEFAULT_FILTERS),
      fetchPlots(filters),
    ]);
    setAllPlots(allRes.plots);
    setFilteredPlots(filtRes.plots);
    setStats(allRes.stats);
  }, [filters]);

  useEffect(() => {
    loadAllAndFiltered().catch(console.error);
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
          loadAllAndFiltered().catch(console.error);
        }
      } catch {
        // Ignore keep-alive frames
      }
    };
    return () => es.close();
  }, [loadAllAndFiltered]);

  const filteredSet = useMemo(
    () => new Set(filteredPlots.map((p) => p.plot_number)),
    [filteredPlots]
  );

  if (adminMode) {
    return (
      <AdminPortal
        plots={allPlots}
        initialToken={urlAdminToken}
        onExit={() => {
          window.history.replaceState({}, "", "/");
          setAdminMode(false);
        }}
        onPlotsChanged={() => loadAllAndFiltered().catch(console.error)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-alabaster text-forest-950">
      <header className="sticky top-0 z-40 bg-alabaster/90 backdrop-blur-md border-b border-forest-900/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2.5">
            <Trees className="w-6 h-6 text-forest-800" />
            <span className="font-serif text-2xl font-semibold tracking-tight">Treesongs</span>
            <span className="hidden sm:inline text-xs uppercase tracking-[0.2em] text-forest-800/60">
              Limuru
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-forest-900/80">
            <a href="#estate" className="hover:text-forest-950">The Estate</a>
            <a href="#master-plan" className="hover:text-forest-950">Master Plan</a>
            <a href="#collections" className="hover:text-forest-950">Collections</a>
          </nav>

          <div className="flex items-center gap-3">
            <span
              title={liveConnected ? "Connected to live inventory feed" : "Reconnecting..."}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-forest-100 px-3 py-1 text-[11px] font-medium text-forest-900"
            >
              <Radio
                className={`w-3 h-3 ${liveConnected ? "text-emerald-600" : "text-amber-600"}`}
              />
              {liveConnected ? "Live Inventory" : "Reconnecting"}
            </span>
            <button
              onClick={() => setAdminMode(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-forest-900/20 px-3.5 py-1.5 text-xs font-semibold hover:bg-forest-900 hover:text-alabaster transition"
            >
              <Lock className="w-3.5 h-3.5" /> Admin
            </button>
          </div>
        </div>
      </header>

      {liveNotice && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-forest-950 text-alabaster px-4 py-3 text-xs font-medium shadow-2xl border border-gold/40">
          {liveNotice}
        </div>
      )}

      <section className="relative overflow-hidden bg-forest-950 text-alabaster">
        <div
          className="absolute inset-0 opacity-35 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=2000&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-forest-950/75 via-forest-950/65 to-forest-950" />

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-24 sm:py-32">
          <p className="text-xs uppercase tracking-[0.28em] text-amber-200/90 font-medium">
            Tigoni Highlands · Limuru, Kenya
          </p>
          <h1 className="mt-4 max-w-3xl font-serif text-5xl sm:text-7xl font-medium leading-[1.06]">
            Live among the trees. <br />
            <span className="italic text-amber-100">Wake up to the tea hills.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base sm:text-lg text-alabaster/80 leading-relaxed">
            A 45-acre master-planned gated estate beside Limuru's tea farms, offering half-acre
            and full-acre residential plots designed for private family homes.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#master-plan"
              className="inline-flex items-center gap-2 rounded-full bg-alabaster px-6 py-3.5 text-sm font-semibold text-forest-950 hover:bg-amber-100 transition"
            >
              Explore the 57 Plots <ArrowDownRight className="w-4 h-4" />
            </a>
            <div className="rounded-full border border-white/20 bg-white/10 backdrop-blur px-5 py-3 text-sm">
              <span className="font-semibold text-amber-200">
                {stats ? stats.available : 41} plots available
              </span>
              <span className="mx-2 text-white/40">|</span>
              <span>
                From {stats ? formatKES(stats.min_available_price) : "KES 17.5M"}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section id="estate" className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
              A Master-Planned Community in the Hills
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-medium leading-tight">
              Every plot is priced for its outlook, privacy, setting, size, and slope.
            </h2>
            <p className="text-forest-900/75 leading-relaxed">
              A staffed gatehouse and landscaped entrance boulevard lead to quiet internal roads,
              native green corridors, estate ponds, and a seasonal highland stream. No two positions
              are identical.
            </p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            {[
              { label: "Total Estate Acres", value: "45" },
              { label: "Plots in Total", value: String(stats?.total ?? 57) },
              { label: "Half-Acre Plots", value: String(stats?.half_acre_count ?? 49) },
              { label: "Larger & Full-Acre", value: String(stats?.full_acre_count ?? 8) },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl bg-white p-6 border border-forest-900/10 shadow-sm"
              >
                <p className="font-serif text-5xl font-semibold text-forest-900">{item.value}</p>
                <p className="mt-2 text-xs uppercase tracking-wider text-forest-900/60">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {SETTINGS.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.title}
                className="rounded-2xl bg-sand/60 p-5 border border-forest-900/10 space-y-2.5"
              >
                <Icon className="w-5 h-5 text-forest-800" />
                <h3 className="font-serif text-xl font-semibold">{s.title}</h3>
                <p className="text-xs leading-relaxed text-forest-900/75">{s.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section id="master-plan" className="bg-white border-y border-forest-900/10 py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
                Interactive Master Plan & Live Catalogue
              </p>
              <h2 className="mt-1 font-serif text-4xl sm:text-5xl font-medium">Find Your Plot</h2>
            </div>

            {stats && (
              <div className="flex flex-wrap gap-2 text-xs font-medium">
                <span className="rounded-full bg-forest-900 text-white px-3 py-1">
                  Available: {stats.available}
                </span>
                <span className="rounded-full bg-amber-100 text-amber-900 px-3 py-1">
                  Booked: {stats.booked}
                </span>
                <span className="rounded-full bg-orange-100 text-orange-900 px-3 py-1">
                  Reserved: {stats.reserved}
                </span>
                <span className="rounded-full bg-stone-200 text-stone-800 px-3 py-1">
                  Sold: {stats.sold}
                </span>
                <span className="rounded-full bg-forest-100 text-forest-900 px-3 py-1">
                  To be developed: {stats.to_be_developed}
                </span>
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-alabaster p-4 sm:p-5 border border-forest-900/10 space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-forest-900/80">
                <SlidersHorizontal className="w-4 h-4 text-gold" />
                Showing {filteredPlots.length} of {allPlots.length} Plots
              </span>
              <button
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="inline-flex items-center gap-1 text-xs font-medium text-forest-800 hover:underline"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Filters
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <select
                aria-label="Filter by Status"
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="rounded-lg border border-forest-900/15 bg-white px-3 py-2 text-xs font-medium"
              >
                <option value="Any">Status: Any</option>
                <option value="Available">Available</option>
                <option value="Booked">Booked</option>
                <option value="Reserved">Reserved</option>
                <option value="Sold">Sold</option>
                <option value="To be developed">To be developed</option>
              </select>

              <select
                aria-label="Filter by Collection"
                value={filters.collection}
                onChange={(e) => setFilters({ ...filters, collection: e.target.value })}
                className="rounded-lg border border-forest-900/15 bg-white px-3 py-2 text-xs font-medium"
              >
                <option value="Any">Collection: Any</option>
                <option value="Signature">Signature</option>
                <option value="Premier">Premier</option>
                <option value="Select">Select</option>
                <option value="Estate Acre">Estate Acre</option>
                <option value="Bungalow House">Bungalow House</option>
              </select>

              <select
                aria-label="Filter by Size"
                value={filters.size}
                onChange={(e) => setFilters({ ...filters, size: e.target.value })}
                className="rounded-lg border border-forest-900/15 bg-white px-3 py-2 text-xs font-medium"
              >
                <option value="Any">Size: Any</option>
                <option value="Half acre">Half acre</option>
                <option value="Larger / full acre">Larger / full acre</option>
              </select>

              <select
                aria-label="Filter by Feature"
                value={filters.feature}
                onChange={(e) => setFilters({ ...filters, feature: e.target.value })}
                className="rounded-lg border border-forest-900/15 bg-white px-3 py-2 text-xs font-medium"
              >
                <option value="Any">Feature: Any</option>
                <option value="City view">City view</option>
                <option value="Privacy">Privacy</option>
                <option value="Tea farms">Tea farms</option>
                <option value="Water feature">Water feature</option>
                <option value="Green corridor">Green corridor</option>
                <option value="Quiet inner-road position">Quiet inner-road position</option>
              </select>

              <input
                type="number"
                min="0"
                step="0.5"
                placeholder="Min KES (M)"
                value={filters.min_price}
                onChange={(e) => setFilters({ ...filters, min_price: e.target.value })}
                className="rounded-lg border border-forest-900/15 bg-white px-3 py-2 text-xs"
              />

              <input
                type="number"
                min="0"
                step="0.5"
                placeholder="Max KES (M)"
                value={filters.max_price}
                onChange={(e) => setFilters({ ...filters, max_price: e.target.value })}
                className="rounded-lg border border-forest-900/15 bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>

          <MasterPlanMap
            allPlots={allPlots}
            filteredPlotNumbers={filteredSet}
            selectedPlot={selectedPlot}
            onSelectPlot={setSelectedPlot}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[540px] overflow-y-auto pr-1">
            {filteredPlots.map((plot) => (
              <button
                key={plot.plot_number}
                onClick={() => setSelectedPlot(plot)}
                className="text-left rounded-xl border border-forest-900/10 bg-alabaster/70 hover:bg-forest-100/70 hover:border-forest-800/40 p-4 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif text-2xl font-semibold">Plot {plot.plot_number}</span>
                  <span className="rounded-full bg-white border border-forest-900/15 px-2.5 py-0.5 text-[11px] font-semibold">
                    {plot.status}
                  </span>
                </div>
                <p className="mt-1 text-sm font-semibold text-forest-800">
                  {formatKES(plot.price_kes)}
                </p>
                <p className="mt-1 text-xs text-forest-900/70">
                  {plot.collection} · {plot.area_sqm.toLocaleString()} sqm ({plot.size_category})
                </p>
                <p className="mt-2 text-[11px] text-forest-800/70 truncate">{plot.features}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section id="collections" className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
        <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
          Five Distinct Ways to Own
        </p>
        <h2 className="mt-1 font-serif text-4xl sm:text-5xl font-medium">
          Ways to Own a Piece of Treesongs
        </h2>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {COLLECTIONS.map((col) => (
            <div
              key={col.name}
              className="rounded-2xl bg-white p-6 border border-forest-900/10 flex flex-col justify-between shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-3xl font-medium">{col.name}</h3>
                  <span className="text-xs font-semibold text-forest-800 bg-forest-100 px-2.5 py-1 rounded-full">
                    {col.count}
                  </span>
                </div>
                <p className="mt-3 text-sm text-forest-900/75 leading-relaxed">{col.summary}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-forest-900/10 flex items-center justify-between">
                <span className="text-sm font-semibold text-forest-950">{col.range}</span>
                <a
                  href="#master-plan"
                  onClick={() => setFilters({ ...DEFAULT_FILTERS, collection: col.name })}
                  className="text-xs font-semibold uppercase tracking-wider text-forest-800 hover:text-gold"
                >
                  Filter Plots
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="bg-forest-950 text-alabaster/80 py-14">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-serif text-2xl text-alabaster">Treesongs Limuru</p>
            <p className="mt-1 text-xs text-alabaster/60">
              45-Acre Master-Planned Estate · Tigoni, Limuru, Kiambu County, Kenya
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <a href="#master-plan" className="hover:text-white">Master Plan</a>
            <a href="/sitemap.xml" className="hover:text-white">Sitemap</a>
            <button onClick={() => setAdminMode(true)} className="hover:text-white">
              Admin Portal
            </button>
          </div>
        </div>
      </footer>

      <PlotModal plot={selectedPlot} onClose={() => setSelectedPlot(null)} />
    </div>
  );
}
