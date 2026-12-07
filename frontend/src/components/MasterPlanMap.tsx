import React, { useRef, useState } from "react";
import { Plus, Minus, Maximize2, Layers, Tag, FileImage, ExternalLink } from "lucide-react";
import { Plot } from "../types";
import { formatKES } from "../api";
import { ESTATE_MEDIA } from "../media";
import { CATALOGUE_BY_PLOT } from "../catalogueData";

interface MasterPlanMapProps {
  allPlots: Plot[];
  filteredPlotNumbers: Set<number>;
  selectedPlot: Plot | null;
  hoveredPlotNumber: number | null;
  onHoverPlot: (plotNumber: number | null) => void;
  onSelectPlot: (plot: Plot) => void;
}

type Pt = [number, number];
type MapViewMode = "status" | "prices" | "official";

// Main estate tilted frame (+20.5 deg clockwise): +u runs east along boulevard, +v runs south along spine
const MAIN_ANGLE = (20.5 * Math.PI) / 180;
const MAIN_COS = Math.cos(MAIN_ANGLE);
const MAIN_SIN = Math.sin(MAIN_ANGLE);
const MAIN_X0 = 374;
const MAIN_Y0 = 72;

function toMain(u: number, v: number): Pt {
  return [
    +(MAIN_X0 + MAIN_COS * u - MAIN_SIN * v).toFixed(1),
    +(MAIN_Y0 + MAIN_SIN * u + MAIN_COS * v).toFixed(1),
  ];
}

function mainRect(u1: number, v1: number, u2: number, v2: number): Pt[] {
  return [toMain(u1, v1), toMain(u2, v1), toMain(u2, v2), toMain(u1, v2)];
}

function mainPoly(pts: Pt[]): Pt[] {
  return pts.map(([u, v]) => toMain(u, v));
}

function uWest(v: number): number {
  if (v <= 187.5) {
    return +(-108 - ((v - 10) / 177.5) * 24).toFixed(1);
  }
  return +(-132 + ((v - 201.5) / 224.5) * 26).toFixed(1);
}

function uEast(v: number): number {
  return +(160 - ((v - 62) / 386) * 74).toFixed(1);
}

// Southwest bungalow peninsula tilted frame (-35.5 deg): +p runs northeast, +q runs southeast
const PEN_ANGLE = (-35.5 * Math.PI) / 180;
const PEN_COS = Math.cos(PEN_ANGLE);
const PEN_SIN = Math.sin(PEN_ANGLE);
const PEN_X0 = 24;
const PEN_Y0 = 612;

function toPen(p: number, q: number): Pt {
  return [
    +(PEN_X0 + PEN_COS * p - PEN_SIN * q).toFixed(1),
    +(PEN_Y0 + PEN_SIN * p + PEN_COS * q).toFixed(1),
  ];
}

function penRect(p1: number, q1: number, p2: number, q2: number): Pt[] {
  return [toPen(p1, q1), toPen(p2, q1), toPen(p2, q2), toPen(p1, q2)];
}

function toPointsAttr(pts: Pt[]): string {
  return pts.map(([x, y]) => `${x},${y}`).join(" ");
}

function centroid(pts: Pt[]): Pt {
  const sum = pts.reduce((acc, [x, y]) => [acc[0] + x, acc[1] + y], [0, 0]);
  return [+(sum[0] / pts.length).toFixed(1), +(sum[1] / pts.length).toFixed(1)];
}

// Exact 57-plot polygons matching the Treesongs Selling Catalogue Master Plan (Page 3)
const PLOT_POLYGONS: Record<number, Pt[]> = {
  // --- Southwest Bungalow Cluster (Plots 1-9: Upper Row 5-6-7-8, Lower Row 4-3-2-1, Wedge 9) ---
  5: [toPen(10, 0), toPen(34.5, 0), toPen(34.5, 34), toPen(0, 34), toPen(0, 14)],
  6: penRect(37, 0, 71.5, 34),
  7: penRect(74, 0, 108.5, 34),
  8: penRect(111, 0, 145.5, 34),

  4: penRect(0, 39, 34.5, 73),
  3: penRect(37, 39, 71.5, 73),
  2: penRect(74, 39, 108.5, 73),
  1: penRect(111, 39, 145.5, 73),

  9: [
    toPen(148.5, 0),
    [238, 548],
    toPen(148.5, 72),
  ],

  // --- Main Estate: West of Central Spine, North of Boulevard ---
  42: mainPoly([[uWest(10), 10], [-75, 10], [-75, 48], [uWest(48), 48]]),
  43: mainRect(-72.5, 10, -40, 48),
  44: mainRect(-37.5, 10, -5.5, 48),

  41: mainPoly([[uWest(57), 57], [-80, 57], [-80, 96], [uWest(96), 96]]),
  40: mainRect(-77.5, 57, -43, 96),
  39: mainRect(-40.5, 57, -5.5, 96),

  36: mainPoly([[uWest(98.5), 98.5], [-83, 98.5], [-83, 137.5], [uWest(137.5), 137.5]]),
  37: mainRect(-80.5, 98.5, -44, 137.5),
  38: mainRect(-41.5, 98.5, -5.5, 137.5),

  35: mainPoly([[uWest(146.5), 146.5], [-88, 146.5], [-88, 187.5], [uWest(187.5), 187.5]]),
  34: mainRect(-85.5, 146.5, -46.5, 187.5),
  33: mainRect(-44, 146.5, -5.5, 187.5),

  // --- Main Estate: West of Central Spine, South of Boulevard ---
  12: mainPoly([[uWest(201.5), 201.5], [-88, 201.5], [-88, 242.5], [uWest(242.5), 242.5]]),
  11: mainRect(-85.5, 201.5, -46.5, 242.5),
  10: mainRect(-44, 201.5, -5.5, 242.5),

  13: mainPoly([[uWest(251.5), 251.5], [-85, 251.5], [-85, 292.5], [uWest(292.5), 292.5]]),
  14: mainRect(-82.5, 251.5, -45, 292.5),
  15: mainRect(-42.5, 251.5, -5.5, 292.5),

  18: mainPoly([[uWest(295), 295], [-82, 295], [-82, 336], [uWest(336), 336]]),
  17: mainRect(-79.5, 295, -43.5, 336),
  16: mainRect(-41, 295, -5.5, 336),

  19: mainPoly([[uWest(345), 345], [-60, 345], [-60, 424], [uWest(418), 418]]),
  20: mainPoly([[-57.5, 345], [-5.5, 345], [-5.5, 428], [-57.5, 424]]),

  // --- Main Estate: East of Central Spine, North of Boulevard ---
  57: mainPoly([[5.5, -2], [58, -10], [58, 53], [5.5, 53]]),
  56: mainPoly([[60.5, -10], [113, -10], [113, 53], [60.5, 53]]),
  55: mainPoly([[115.5, -9], [154, 4], [170, 32], [162, 53], [115.5, 53]]),

  51: mainRect(5.5, 62, 41.5, 100),
  52: mainRect(44, 62, 80, 100),
  53: mainRect(82.5, 62, 118.5, 100),
  54: mainPoly([[121, 62], [uEast(62), 62], [uEast(100), 100], [121, 100]]),

  50: mainRect(5.5, 102.5, 49, 140.5),
  49: mainRect(51.5, 102.5, 95, 140.5),
  48: mainPoly([[97.5, 102.5], [uEast(102.5), 102.5], [uEast(140.5), 140.5], [97.5, 140.5]]),

  45: mainRect(5.5, 149.5, 46.5, 187.5),
  46: mainRect(49, 149.5, 90, 187.5),
  47: mainPoly([[92.5, 149.5], [uEast(149.5), 149.5], [uEast(187.5), 187.5], [92.5, 187.5]]),

  // --- Main Estate: East of Central Spine, South of Boulevard ---
  32: mainRect(5.5, 201.5, 64, 242.5),
  31: mainPoly([[66.5, 201.5], [uEast(201.5), 201.5], [uEast(242.5), 242.5], [66.5, 242.5]]),

  30: mainRect(5.5, 251.5, 32.5, 305),
  29: mainRect(35, 251.5, 62, 305),
  28: mainRect(64.5, 251.5, 91.5, 305),
  27: mainPoly([[94, 251.5], [uEast(251.5), 251.5], [uEast(305), 305], [94, 305]]),

  26: mainRect(5.5, 307.5, 29.5, 361),
  25: mainRect(32, 307.5, 56, 361),
  24: mainRect(58.5, 307.5, 82.5, 361),
  23: mainPoly([[85, 307.5], [uEast(307.5), 307.5], [uEast(361), 361], [85, 361]]),

  21: mainPoly([[5.5, 370], [49, 370], [49, 446], [15, 444], [5.5, 434]]),
  22: mainPoly([[51.5, 370], [uEast(370), 370], [uEast(432), 432], [80, 446], [51.5, 446]]),
};

const ROAD_POLYGONS = {
  spine: mainRect(-5.5, 10, 5.5, 434),
  westLane1: mainPoly([[uWest(48), 48], [-5.5, 48], [-5.5, 57], [uWest(57), 57]]),
  westLane2: mainPoly([[uWest(137.5), 137.5], [-5.5, 137.5], [-5.5, 146.5], [uWest(146.5), 146.5]]),
  westLane3: mainPoly([[uWest(242.5), 242.5], [-5.5, 242.5], [-5.5, 251.5], [uWest(251.5), 251.5]]),
  westLane4: mainPoly([[uWest(336), 336], [-5.5, 336], [-5.5, 345], [uWest(345), 345]]),
  eastLane1: mainPoly([[5.5, 53], [162, 53], [uEast(62), 62], [5.5, 62]]),
  eastLane2: mainPoly([[5.5, 140.5], [uEast(140.5), 140.5], [uEast(149.5), 149.5], [5.5, 149.5]]),
  eastLane3: mainPoly([[5.5, 242.5], [uEast(242.5), 242.5], [uEast(251.5), 251.5], [5.5, 251.5]]),
  eastLane4: mainPoly([[5.5, 361], [uEast(361), 361], [uEast(370), 370], [5.5, 370]]),
  boulevard: mainPoly([[-196, 188.5], [uEast(187.5), 187.5], [uEast(201.5), 201.5], [-196, 200.5]]),
  peninsulaInnerLane: penRect(0, 34, 146, 39),
  peninsulaRoad: penRect(-14, 74.5, 152, 83),
};

const PENINSULA_CULDESAC = toPen(153, 78.7);

const STATUS_STYLE: Record<
  string,
  { fill: string; hoverFill: string; stroke: string; text: string; sub: string }
> = {
  Available: { fill: "#8DB691", hoverFill: "#6A9970", stroke: "#FBF9F4", text: "#183022", sub: "" },
  Booked: { fill: "#E4A857", hoverFill: "#D4933B", stroke: "#FBF9F4", text: "#3B2408", sub: "Booked" },
  Reserved: { fill: "#EBD775", hoverFill: "#DEC344", stroke: "#FBF9F4", text: "#3B3107", sub: "Reserved" },
  Sold: { fill: "#C63D36", hoverFill: "#A92E2E", stroke: "#FBF9F4", text: "#FFFFFF", sub: "Sold" },
  "To be developed": { fill: "#8AAAD0", hoverFill: "#7194BF", stroke: "#FBF9F4", text: "#162C46", sub: "To develop" },
};

const COLLECTION_STYLE: Record<
  string,
  { fill: string; hoverFill: string; stroke: string; text: string }
> = {
  Signature: { fill: "#C69D3B", hoverFill: "#A98229", stroke: "#FBF9F4", text: "#FFFFFF" },
  Premier: { fill: "#2F6B94", hoverFill: "#245577", stroke: "#FBF9F4", text: "#FFFFFF" },
  Select: { fill: "#83AD7C", hoverFill: "#699363", stroke: "#FBF9F4", text: "#152B1E" },
  "Estate Acre": { fill: "#8A2D26", hoverFill: "#70211B", stroke: "#FBF9F4", text: "#FFFFFF" },
  "Bungalow House": { fill: "#8B9396", hoverFill: "#727A7D", stroke: "#FBF9F4", text: "#FFFFFF" },
};

export const MasterPlanMap: React.FC<MasterPlanMapProps> = ({
  allPlots,
  filteredPlotNumbers,
  selectedPlot,
  hoveredPlotNumber,
  onHoverPlot,
  onSelectPlot,
}) => {
  const [viewMode, setViewMode] = useState<MapViewMode>("status");
  const [planMissing, setPlanMissing] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragOrigin = useRef({ x: 0, y: 0 });

  const hoveredPlot =
    hoveredPlotNumber !== null
      ? allPlots.find((p) => p.plot_number === hoveredPlotNumber) || null
      : null;

  function resetView() {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }

  function switchMode(mode: MapViewMode) {
    setViewMode(mode);
    resetView();
  }

  function handleMouseDown(e: React.MouseEvent) {
    if (zoom <= 1) return;
    setDragging(true);
    dragOrigin.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  }

  function handleMouseMove(e: React.MouseEvent) {
    if (!dragging) return;
    setPan({
      x: e.clientX - dragOrigin.current.x,
      y: e.clientY - dragOrigin.current.y,
    });
  }

  function stopDrag() {
    setDragging(false);
  }

  return (
    <div className="relative rounded-2xl border border-stone-200 bg-[#FBF9F4] overflow-hidden select-none h-[640px] flex flex-col">
      {/* Zoom & Reset Controls */}
      <div className="absolute top-3.5 left-3.5 z-20 flex flex-col rounded-lg border border-stone-200 bg-white shadow-sm overflow-hidden">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(3, +(z + 0.35).toFixed(2)))}
          title="Zoom in"
          aria-label="Zoom in map"
          className="p-2 text-forest-900 hover:bg-stone-100 border-b border-stone-200 transition"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            setZoom((z) => {
              const next = Math.max(1, +(z - 0.35).toFixed(2));
              if (next === 1) setPan({ x: 0, y: 0 });
              return next;
            });
          }}
          title="Zoom out"
          aria-label="Zoom out map"
          className="p-2 text-forest-900 hover:bg-stone-100 border-b border-stone-200 transition"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={resetView}
          title="Reset map view"
          aria-label="Reset map view"
          className="p-2 text-forest-900 hover:bg-stone-100 transition"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>

      {/* Map Mode Switcher: Live Availability | Catalogue Prices | Official CAD */}
      <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-1 rounded-lg border border-stone-200 bg-white/95 backdrop-blur p-1 shadow-sm">
        <button
          type="button"
          onClick={() => switchMode("status")}
          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition ${
            viewMode === "status"
              ? "bg-[#123123] text-white"
              : "text-stone-600 hover:text-[#123123]"
          }`}
        >
          <Layers className="w-3.5 h-3.5" /> Status
        </button>
        <button
          type="button"
          onClick={() => switchMode("prices")}
          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition ${
            viewMode === "prices"
              ? "bg-[#123123] text-white"
              : "text-stone-600 hover:text-[#123123]"
          }`}
        >
          <Tag className="w-3.5 h-3.5" /> Prices
        </button>
        <button
          type="button"
          onClick={() => switchMode("official")}
          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition ${
            viewMode === "official"
              ? "bg-[#123123] text-white"
              : "text-stone-600 hover:text-[#123123]"
          }`}
        >
          <FileImage className="w-3.5 h-3.5" /> Official Plan
        </button>
      </div>

      {/* Interactive Map Canvas */}
      <div
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stopDrag}
        onMouseLeave={stopDrag}
        className={`flex-1 w-full h-full flex items-center justify-center overflow-hidden ${
          zoom > 1 ? (dragging ? "cursor-grabbing" : "cursor-grab") : "cursor-default"
        }`}
      >
        {viewMode === "official" ? (
          planMissing ? (
            <div className="p-8 text-center max-w-md space-y-2 text-xs text-stone-600">
              <p className="font-semibold text-sm text-[#123123]">
                Official Master Plan Image Not Added Yet
              </p>
              <p>
                Save your master plan file as{" "}
                <code className="rounded bg-stone-200 px-1.5 py-0.5">
                  frontend/public/images/master-plan.jpg
                </code>{" "}
                and refresh the page.
              </p>
            </div>
          ) : (
            <img
              src={ESTATE_MEDIA.masterPlan.local}
              alt={ESTATE_MEDIA.masterPlan.alt}
              draggable={false}
              onError={() => setPlanMissing(true)}
              className="max-h-[620px] max-w-full object-contain"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: "center center",
                transition: dragging ? "none" : "transform 180ms ease-out",
              }}
            />
          )
        ) : (
          <svg
            viewBox="0 10 580 700"
            className="w-full h-full max-h-[640px]"
            role="img"
            aria-label="Interactive 57-Plot Master Plan of Treesongs Estate Limuru"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: "center center",
              transition: dragging ? "none" : "transform 180ms ease-out",
            }}
          >
            {/* Internal Road Network & Entrance Boulevard */}
            <g>
              <polygon points={toPointsAttr(ROAD_POLYGONS.spine)} fill="#CACBC4" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.westLane1)} fill="#D5D7D0" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.westLane2)} fill="#D5D7D0" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.westLane3)} fill="#D5D7D0" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.westLane4)} fill="#D5D7D0" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.eastLane1)} fill="#D5D7D0" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.eastLane2)} fill="#D5D7D0" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.eastLane3)} fill="#D5D7D0" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.eastLane4)} fill="#D5D7D0" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.boulevard)} fill="#9D9D96" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.peninsulaInnerLane)} fill="#D5D7D0" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.peninsulaRoad)} fill="#A6A9A2" />
              <circle cx={PENINSULA_CULDESAC[0]} cy={PENINSULA_CULDESAC[1]} r="7.5" fill="#A6A9A2" />
              <circle cx={PENINSULA_CULDESAC[0]} cy={PENINSULA_CULDESAC[1]} r="3.2" fill="#FBF9F4" />
            </g>

            {/* Estate Ponds & Seasonal Stream */}
            <g>
              <path
                d="M 134 488 C 142 478, 160 482, 176 485 C 192 488, 206 495, 201 505 C 196 514, 174 514, 158 507 C 142 501, 128 496, 134 488 Z"
                fill="#8BBDE0"
                stroke="#6EA6CF"
                strokeWidth="1"
              />
              <path
                d="M 214 512 C 222 506, 240 510, 252 519 C 258 525, 250 534, 236 531 C 223 528, 208 519, 214 512 Z"
                fill="#8BBDE0"
                stroke="#6EA6CF"
                strokeWidth="1"
              />
              <path
                d="M 254 527 C 282 539, 316 551, 360 564"
                fill="none"
                stroke="#9BC6E4"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </g>

            {/* All 57 Interactive Plot Polygons */}
            {allPlots.map((plot) => {
              const pts = PLOT_POLYGONS[plot.plot_number];
              if (!pts) return null;

              const cat = CATALOGUE_BY_PLOT[plot.plot_number];
              const isMatched = filteredPlotNumbers.has(plot.plot_number);
              const isSelected = selectedPlot?.plot_number === plot.plot_number;
              const isHovered = hoveredPlotNumber === plot.plot_number;
              const [cx, cy] = centroid(pts);
              const isCompact = plot.plot_number >= 23 && plot.plot_number <= 30;

              let fill = "#8DB691";
              let stroke = "#FBF9F4";
              let textColor = "#183022";
              let subLabel = "";

              if (viewMode === "prices") {
                const colStyle =
                  COLLECTION_STYLE[plot.collection] || COLLECTION_STYLE.Select;
                fill = isHovered ? colStyle.hoverFill : colStyle.fill;
                stroke = colStyle.stroke;
                textColor = colStyle.text;
                subLabel = cat ? cat.map_badge : "";
              } else {
                const st = STATUS_STYLE[plot.status] || STATUS_STYLE.Available;
                fill = isHovered ? st.hoverFill : st.fill;
                stroke = st.stroke;
                textColor = st.text;
                subLabel = st.sub;
              }

              return (
                <g
                  key={plot.plot_number}
                  role="button"
                  tabIndex={0}
                  aria-label={`Plot ${plot.plot_number}, ${plot.collection}, ${plot.status}, ${formatKES(plot.price_kes)}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectPlot(plot);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectPlot(plot);
                    }
                  }}
                  onMouseEnter={() => onHoverPlot(plot.plot_number)}
                  onMouseLeave={() => onHoverPlot(null)}
                  className="cursor-pointer transition-opacity duration-200 focus:outline-none"
                  style={{ opacity: isMatched ? 1 : 0.2 }}
                >
                  <polygon
                    points={toPointsAttr(pts)}
                    fill={fill}
                    stroke={isSelected || isHovered ? "#123123" : stroke}
                    strokeWidth={isSelected || isHovered ? 2.4 : 1.4}
                    strokeLinejoin="round"
                  />
                  <text
                    x={cx}
                    y={subLabel ? cy - 1.5 : cy + 3.5}
                    textAnchor="middle"
                    fill={textColor}
                    fontSize={isCompact ? "9.5" : "10.5"}
                    fontWeight="700"
                  >
                    {plot.plot_number}
                  </text>
                  {subLabel && (
                    <text
                      x={cx}
                      y={cy + 8.5}
                      textAnchor="middle"
                      fill={textColor}
                      fontSize={isCompact ? "5.6" : "6.4"}
                      fontWeight="600"
                    >
                      {subLabel}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Geographic Orientation Labels */}
            <text x="66" y="168" fill="#5D645E" fontSize="10" fontWeight="500">
              Boulevard entrance
            </text>
            <text x="62" y="348" fill="#5D645E" fontSize="10.5" fontWeight="500">
              Tea farms
            </text>
            <text x="86" y="488" fill="#5D645E" fontSize="10" fontWeight="500">
              Ponds
            </text>
            <text x="435" y="346" fill="#5D645E" fontSize="10.5" fontWeight="500">
              Nairobi view
            </text>

            {/* Half / Full Acre Summary Stamp (Catalogue Page 3) */}
            <g transform="translate(432, 376)">
              <text x="0" y="0" fill="#2A332D" fontSize="9.5" fontWeight="600">
                Half Acres: 49 no.
              </text>
              <text x="0" y="14" fill="#2A332D" fontSize="9.5" fontWeight="600">
                Full Acres: 8 no.
              </text>
            </g>

            {/* Compass Rose (Bottom Right) */}
            <g transform="translate(518, 636)">
              <circle cx="0" cy="0" r="17" fill="none" stroke="#4D544E" strokeWidth="1.2" />
              <line x1="0" y1="-23" x2="0" y2="17" stroke="#4D544E" strokeWidth="1.1" />
              <polygon points="0,-24 -4,-15 4,-15" fill="#183022" />
              <text x="0" y="-28" textAnchor="middle" fill="#183022" fontSize="10" fontWeight="700">
                N
              </text>
            </g>
          </svg>
        )}
      </div>

      {/* Catalogue Legend Strip When Viewing Prices Mode */}
      {viewMode === "prices" && !hoveredPlot && (
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-center gap-3 rounded-lg bg-white/95 backdrop-blur border border-stone-200 px-3 py-1.5 text-[10.5px] text-stone-700 shadow-sm">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#C69D3B]" /> Signature (30–35M)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#2F6B94]" /> Premier (22–25M)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#83AD7C]" /> Select (17.5–20M)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#8A2D26]" /> Estate Acres (66–70M)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#8B9396]" /> Reserved Bungalow
          </span>
        </div>
      )}

      {/* Bottom Floating Bar */}
      {viewMode === "official" && !planMissing ? (
        <div className="absolute bottom-3 right-3 z-20">
          <a
            href={ESTATE_MEDIA.masterPlan.local}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#123123] text-white px-3 py-2 text-xs font-medium shadow-lg hover:bg-forest-800 transition"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Open Full-Size Plan
          </a>
        </div>
      ) : (
        hoveredPlot && (
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#123123]/95 text-white px-3.5 py-2 text-xs shadow-lg">
            <div className="flex items-center gap-2.5">
              <span className="font-serif text-base font-semibold">
                Plot {hoveredPlot.plot_number}
              </span>
              <span className="rounded bg-white/15 px-2 py-0.5">{hoveredPlot.collection}</span>
              <span className="rounded bg-amber-300/20 text-amber-200 px-2 py-0.5">
                {hoveredPlot.status}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span>
                {hoveredPlot.area_sqm.toLocaleString()} sqm
                {CATALOGUE_BY_PLOT[hoveredPlot.plot_number]
                  ? ` (${CATALOGUE_BY_PLOT[hoveredPlot.plot_number].acres} ac)`
                  : ""}
              </span>
              <span className="font-semibold text-amber-200">
                {formatKES(hoveredPlot.price_kes)}
              </span>
            </div>
          </div>
        )
      )}
    </div>
  );
};
