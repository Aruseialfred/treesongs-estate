export interface CataloguePlotSpec {
  plot_number: number;
  area_sqm: number;
  acres: string;
  size_label: "Half Acre" | "Full Acre";
  size_category: "Half acre" | "Larger / full acre";
  collection: "Signature" | "Premier" | "Select" | "Estate Acre" | "Bungalow House";
  features: string;
  price_kes: number;
  price_per_sqm: number;
  map_badge: string;
}

export const ESTATE_HIGHLIGHTS = [
  { value: "57", label: "Plots in Total" },
  { value: "49", label: "Half-Acre Plots" },
  { value: "8", label: "Full-Acre Plots" },
  { value: "45", label: "Acres" },
];

export const PRICING_FACTORS = [
  {
    key: "city",
    title: "City View",
    description: "Eastern, open-outlook plots that look out beyond the estate.",
  },
  {
    key: "privacy",
    title: "Privacy",
    description: "Perimeter and corner positions buffered by green strips and landscaped edges.",
  },
  {
    key: "tea",
    title: "Proximity to Tea Farms",
    description: "Western plots overlooking neighbouring tea estates — calm, green and open.",
  },
  {
    key: "water",
    title: "Water Feature",
    description: "Plots beside the estate ponds and seasonal stream.",
  },
  {
    key: "corridor",
    title: "Green Corridor",
    description: "Plots fronting the tree-lined boulevard and internal green pockets.",
  },
  {
    key: "size",
    title: "Size",
    description:
      "Half-acre plots (about 2,020–2,150 sqm) and full-acre Estate Plots (3,114–4,075 sqm).",
  },
  {
    key: "slope",
    title: "Slope",
    description: "Gentler, easier-to-build ground commands a higher price.",
  },
];

export const CATALOGUE_COLLECTIONS = [
  {
    id: "Signature",
    title: "Signature Collection",
    summary: "Half-acre plots with the strongest combination of view, privacy and setting.",
    count: 13,
    range: "KES 30M – KES 35M",
    swatch: "#C69D3B",
  },
  {
    id: "Premier",
    title: "Premier Collection",
    summary: "Well-placed half-acre plots with a clear advantage in position or outlook.",
    count: 11,
    range: "KES 22M – KES 25M",
    swatch: "#2F6B94",
  },
  {
    id: "Select",
    title: "Select Collection",
    summary: "The entry point to Treesongs — half-acre plots on the boulevard and inner roads.",
    count: 17,
    range: "KES 17.5M – KES 20M",
    swatch: "#7BA674",
  },
  {
    id: "Estate Acre",
    title: "Estate Acres",
    summary: "Full-acre plots including the waterfront acres beside the ponds.",
    count: 7,
    range: "KES 66M – KES 70M",
    swatch: "#8A2D26",
  },
  {
    id: "Bungalow House",
    title: "Bungalow House Plots",
    summary: "Plots 1 to 9 — reserved for bungalow houses, by the ponds and western edge.",
    count: 9,
    range: "Enquire for Packages",
    swatch: "#788084",
  },
] as const;

type RawRow = [
  number,
  number,
  string,
  "Half Acre" | "Full Acre",
  "Signature" | "Premier" | "Select" | "Estate Acre" | "Bungalow House",
  string,
  number
];

const RAW_SCHEDULE: RawRow[] = [
  [1, 2023, "0.50", "Half Acre", "Bungalow House", "Quiet inner-road position", 0],
  [2, 2023, "0.50", "Half Acre", "Bungalow House", "Quiet inner-road position", 0],
  [3, 2023, "0.50", "Half Acre", "Bungalow House", "Quiet inner-road position", 0],
  [4, 2023, "0.50", "Half Acre", "Bungalow House", "Tea farms", 0],
  [5, 2023, "0.50", "Half Acre", "Bungalow House", "Tea farms", 0],
  [6, 2023, "0.50", "Half Acre", "Bungalow House", "Tea farms", 0],
  [7, 2023, "0.50", "Half Acre", "Bungalow House", "Tea farms", 0],
  [8, 2023, "0.50", "Half Acre", "Bungalow House", "Water feature", 0],
  [9, 3114, "0.77", "Full Acre", "Bungalow House", "Water feature", 0],
  [10, 2023, "0.50", "Half Acre", "Select", "Green corridor", 17500000],
  [11, 2023, "0.50", "Half Acre", "Select", "Green corridor", 19000000],
  [12, 2023, "0.50", "Half Acre", "Select", "Tea farms, Green corridor", 20000000],
  [13, 2030, "0.50", "Half Acre", "Signature", "Privacy, Tea farms", 30000000],
  [14, 2030, "0.50", "Half Acre", "Premier", "Quiet inner-road position", 22000000],
  [15, 2030, "0.50", "Half Acre", "Select", "Quiet inner-road position", 20000000],
  [16, 2030, "0.50", "Half Acre", "Select", "Quiet inner-road position", 20000000],
  [17, 2030, "0.50", "Half Acre", "Premier", "Quiet inner-road position", 22000000],
  [18, 2030, "0.50", "Half Acre", "Signature", "Privacy, Tea farms", 30000000],
  [19, 4050, "1.00", "Full Acre", "Estate Acre", "Privacy, Tea farms, Water feature", 70000000],
  [20, 4050, "1.00", "Full Acre", "Estate Acre", "Privacy, Water feature, Green corridor", 70000000],
  [21, 4075, "1.01", "Full Acre", "Estate Acre", "City view, Privacy, Water feature, Green corridor", 70000000],
  [22, 4075, "1.01", "Full Acre", "Estate Acre", "City view, Privacy, Water feature", 70000000],
  [23, 2050, "0.51", "Half Acre", "Signature", "City view, Privacy", 35000000],
  [24, 2050, "0.51", "Half Acre", "Premier", "Quiet inner-road position", 25000000],
  [25, 2050, "0.51", "Half Acre", "Premier", "Quiet inner-road position", 25000000],
  [26, 2050, "0.51", "Half Acre", "Select", "Quiet inner-road position", 20000000],
  [27, 2050, "0.51", "Half Acre", "Signature", "City view, Privacy", 35000000],
  [28, 2050, "0.51", "Half Acre", "Premier", "Quiet inner-road position", 25000000],
  [29, 2050, "0.51", "Half Acre", "Premier", "Quiet inner-road position", 25000000],
  [30, 2050, "0.51", "Half Acre", "Select", "Quiet inner-road position", 20000000],
  [31, 2100, "0.52", "Half Acre", "Signature", "City view, Green corridor", 33000000],
  [32, 2100, "0.52", "Half Acre", "Select", "City view, Green corridor", 20000000],
  [33, 2055, "0.51", "Half Acre", "Select", "Green corridor", 17500000],
  [34, 2055, "0.51", "Half Acre", "Select", "Green corridor", 19000000],
  [35, 2055, "0.51", "Half Acre", "Select", "Tea farms, Green corridor", 20000000],
  [36, 2045, "0.51", "Half Acre", "Signature", "Privacy, Tea farms", 30000000],
  [37, 2045, "0.51", "Half Acre", "Premier", "Quiet inner-road position", 22000000],
  [38, 2045, "0.51", "Half Acre", "Select", "Quiet inner-road position", 20000000],
  [39, 2050, "0.51", "Half Acre", "Select", "Quiet inner-road position", 20000000],
  [40, 2050, "0.51", "Half Acre", "Premier", "Quiet inner-road position", 22000000],
  [41, 2050, "0.51", "Half Acre", "Signature", "Privacy, Tea farms", 30000000],
  [42, 2150, "0.53", "Half Acre", "Signature", "Privacy, Tea farms", 33000000],
  [43, 2150, "0.53", "Half Acre", "Signature", "Privacy", 33000000],
  [44, 2150, "0.53", "Half Acre", "Signature", "Privacy, Green corridor", 33000000],
  [45, 2023, "0.50", "Half Acre", "Select", "Green corridor", 17500000],
  [46, 2023, "0.50", "Half Acre", "Select", "Green corridor", 20000000],
  [47, 2023, "0.50", "Half Acre", "Signature", "City view, Green corridor", 31000000],
  [48, 2030, "0.50", "Half Acre", "Signature", "City view, Privacy", 35000000],
  [49, 2030, "0.50", "Half Acre", "Premier", "Quiet inner-road position", 23000000],
  [50, 2030, "0.50", "Half Acre", "Select", "Quiet inner-road position", 20000000],
  [51, 2050, "0.51", "Half Acre", "Select", "Quiet inner-road position", 20000000],
  [52, 2050, "0.51", "Half Acre", "Premier", "Quiet inner-road position", 23000000],
  [53, 2050, "0.51", "Half Acre", "Premier", "Quiet inner-road position", 23000000],
  [54, 2050, "0.51", "Half Acre", "Signature", "City view, Privacy", 35000000],
  [55, 4050, "1.00", "Full Acre", "Estate Acre", "City view, Privacy, Water feature", 66000000],
  [56, 4050, "1.00", "Full Acre", "Estate Acre", "City view, Privacy", 66000000],
  [57, 4050, "1.00", "Full Acre", "Estate Acre", "Privacy, Green corridor", 66000000],
];

function formatMapBadge(priceKes: number): string {
  if (!priceKes || priceKes <= 0) return "Res.";
  const millions = priceKes / 1_000_000;
  return Number.isInteger(millions) ? `${millions}M` : `${millions.toFixed(1)}M`;
}

export const CATALOGUE_PLOTS: CataloguePlotSpec[] = RAW_SCHEDULE.map(
  ([plot_number, area_sqm, acres, size_label, collection, features, price_kes]) => ({
    plot_number,
    area_sqm,
    acres,
    size_label,
    size_category: size_label === "Full Acre" ? "Larger / full acre" : "Half acre",
    collection,
    features,
    price_kes,
    price_per_sqm: price_kes > 0 ? Math.round(price_kes / area_sqm) : 0,
    map_badge: formatMapBadge(price_kes),
  })
);

export const CATALOGUE_BY_PLOT: Record<number, CataloguePlotSpec> = Object.fromEntries(
  CATALOGUE_PLOTS.map((item) => [item.plot_number, item])
);
