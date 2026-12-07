import React, { useRef, useState } from "react";
import { Plus, Minus, Maximize2, Map, FileImage, ExternalLink } from "lucide-react";
import { Plot } from "../types";
import { formatKES } from "../api";
import { ESTATE_MEDIA } from "../media";

interface MasterPlanMapProps {
  allPlots: Plot[];
  filteredPlotNumbers: Set<number>;
  selectedPlot: Plot | null;
  hoveredPlotNumber: number | null;
  onHoverPlot: (plotNumber: number | null) => void;
  onSelectPlot: (plot: Plot) => void;
}

type Pt = [number, number];

// Main estate tilted frame (+22 deg clockwise): +u runs east along boulevard, +v runs south along spine road
const MAIN_COS = Math.cos((22 * Math.PI) / 180);
const MAIN_SIN = Math.sin((22 * Math.PI) / 180);
const MAIN_X0 = 408;
const MAIN_Y0 = 84;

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

// Southwest bungalow peninsula tilted frame (-34 deg): +p runs northeast, +q runs southeast
const PEN_COS = Math.cos((-34 * Math.PI) / 180);
const PEN_SIN = Math.sin((-34 * Math.PI) / 180);
const PEN_X0 = 46;
const PEN_Y0 = 622;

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

// Exact 57-plot polygon coordinates aligned to the Treesongs Master Plan
const PLOT_POLYGONS: Record<number, Pt[]> = {
  // --- Southwest Bungalow Peninsula (Plots 1-9) ---
  5: [toPen(8, 12), toPen(36, 0), toPen(36, 34), toPen(0, 34)],
  7: penRect(39, 0, 75, 34),
  6: penRect(78, 0, 114, 34),
  8: penRect(117, 0, 153, 34),
  4: penRect(0, 37, 36, 71),
  3: penRect(39, 37, 75, 71),
  2: penRect(78, 37, 114, 71),
  1: penRect(117, 37, 153, 71),
  // Triangular/wedge Plot 9 tucked cleanly below the right pond
  9: [
    [179, 538],
    [276, 558],
    [219, 592],
  ],

  // --- Main Estate: West of Central Spine, North of Boulevard ---
  42: mainPoly([[-124, 2], [-88, 0], [-88, 44], [-131, 44]]),
  43: mainRect(-85, 0, -45, 44),
  44: mainRect(-42, 0, -8, 44),

  41: mainRect(-134, 52, -92, 92),
  40: mainRect(-89, 52, -48, 92),
  39: mainRect(-45, 52, -8, 92),

  36: mainRect(-138, 95, -94, 135),
  37: mainRect(-91, 95, -48, 135),
  38: mainRect(-45, 95, -8, 135),

  35: mainRect(-142, 138, -96, 178),
  34: mainRect(-93, 138, -48, 178),
  33: mainRect(-45, 138, -8, 178),

  // --- Main Estate: West of Central Spine, South of Boulevard ---
  12: mainRect(-142, 194, -96, 232),
  11: mainRect(-93, 194, -48, 232),
  10: mainRect(-45, 194, -8, 232),

  13: mainRect(-140, 240, -95, 278),
  14: mainRect(-92, 240, -48, 278),
  15: mainRect(-45, 240, -8, 278),

  18: mainRect(-136, 281, -93, 319),
  17: mainRect(-90, 281, -48, 319),
  16: mainRect(-45, 281, -8, 319),

  19: mainPoly([[-132, 327], [-72, 327], [-72, 392], [-124, 392]]),
  20: mainRect(-69, 327, -8, 392),

  // --- Main Estate: East of Central Spine, North of Boulevard ---
  57: mainPoly([[8, -4], [60, -10], [60, 62], [8, 62]]),
  56: mainPoly([[63, -10], [115, -12], [115, 62], [63, 62]]),
  55: mainPoly([[118, -11], [156, 2], [176, 36], [168, 62], [118, 62]]),

  51: mainRect(8, 70, 45, 122),
  52: mainRect(48, 70, 85, 122),
  53: mainRect(88, 70, 125, 122),
  54: mainPoly([[128, 70], [166, 70], [156, 122], [128, 122]]),

  50: mainRect(8, 125, 52, 178),
  49: mainRect(55, 125, 100, 178),
  48: mainPoly([[103, 125], [154, 125], [142, 178], [103, 178]]),

  // --- Main Estate: East of Central Spine, South of Boulevard ---
  45: mainRect(8, 194, 50, 232),
  46: mainRect(53, 194, 95, 232),
  47: mainPoly([[98, 194], [139, 194], [128, 232], [98, 232]]),

  32: mainRect(8, 240, 63, 272),
  31: mainPoly([[66, 240], [125, 240], [116, 272], [66, 272]]),

  30: mainRect(8, 275, 34, 318),
  29: mainRect(37, 275, 63, 318),
  28: mainRect(66, 275, 92, 318),
  27: mainPoly([[95, 275], [115, 275], [106, 318], [95, 318]]),

  26: mainRect(8, 321, 31, 364),
  25: mainRect(34, 321, 57, 364),
  24: mainRect(60, 321, 83, 364),
  23: mainPoly([[86, 321], [105, 321], [96, 364], [86, 364]]),

  21: mainRect(8, 372, 48, 434),
  22: mainPoly([[51, 372], [94, 372], [82, 434], [51, 434]]),
};

const ROAD_POLYGONS = {
  boulevard: mainRect(-195, 181, 140, 191),
  spine: mainRect(-5, 0, 5, 434),
  northWestLane: mainRect(-132, 45.5, -5, 50.5),
  northEastLane: mainRect(5, 63.5, 166, 68.5),
  midWestLane: mainRect(-141, 233.5, -5, 238.5),
  midEastLane: mainRect(5, 233.5, 127, 238.5),
  southWestLane: mainRect(-134, 320.5, -5, 325.5),
  southEastLane: mainRect(5, 365.5, 95, 370.5),
  peninsulaRoad: penRect(-12, 74, 158, 82),
};

const PENINSULA_CULDESAC = toPen(161, 78);

const STATUS_STYLE: Record<
  string,
  { fill: string; hoverFill: string; stroke: string; text: string; sub: string }
> = {
  Available: { fill: "#87B08A", hoverFill: "#6B9970", stroke: "#FBF9F4", text: "#183022", sub: "" },
  Booked: { fill: "#E5AB5B", hoverFill: "#D4933B", stroke: "#FBF9F4", text: "#3B2408", sub: "Booked" },
  Reserved: { fill: "#EAD56B", hoverFill: "#DEC344", stroke: "#FBF9F4", text: "#3B3107", sub: "Reserved" },
  Sold: { fill: "#C43B3B", hoverFill: "#A92E2E", stroke: "#FBF9F4", text: "#FFFFFF", sub: "Sold" },
  "To be developed": { fill: "#8CAACE", hoverFill: "#7194BF", stroke: "#FBF9F4", text: "#162C46", sub: "To develop" },
};

export const MasterPlanMap: React.FC<MasterPlanMapProps> = ({
  allPlots,
  filteredPlotNumbers,
  selectedPlot,
  hoveredPlotNumber,
  onHoverPlot,
  onSelectPlot,
}) => {
  const [viewMode, setViewMode] = useState<"interactive" | "official">("interactive");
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

  function switchMode(mode: "interactive" | "official") {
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
    <div className="relative rounded-xl border border-stone-200 bg-[#FBF9F4] overflow-hidden select-none h-[640px] flex flex-col">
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

      {/* Interactive vs Official CAD Master Plan Toggle */}
      <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-1 rounded-lg border border-stone-200 bg-white/95 backdrop-blur p-1 shadow-sm">
        <button
          type="button"
          onClick={() => switchMode("interactive")}
          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition ${
            viewMode === "interactive"
              ? "bg-[#123123] text-white"
              : "text-stone-600 hover:text-[#123123]"
          }`}
        >
           Interactive Plots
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
          <FileImage className="w-3.5 h-3.5" /> Official Master Plan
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
            viewBox="0 0 660 725"
            className="w-full h-full max-h-[640px]"
            role="img"
            aria-label="Interactive 57-Plot Master Plan of Treesongs Estate Limuru"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: "center center",
              transition: dragging ? "none" : "transform 180ms ease-out",
            }}
          >
            {/* Subtle Valley Boundary Lines */}
            <path
              d="M 146 401 L 122 548 M 321 517 L 276 558"
              stroke="#DDD7C8"
              strokeWidth="1.2"
              strokeDasharray="4 4"
              fill="none"
            />

            {/* Internal Roads & Entrance Boulevard */}
            <g>
              <polygon points={toPointsAttr(ROAD_POLYGONS.boulevard)} fill="#9A968C" opacity="0.72" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.spine)} fill="#B6B2A8" opacity="0.7" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.northWestLane)} fill="#C7C3B9" opacity="0.7" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.northEastLane)} fill="#C7C3B9" opacity="0.7" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.midWestLane)} fill="#C7C3B9" opacity="0.7" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.midEastLane)} fill="#C7C3B9" opacity="0.7" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.southWestLane)} fill="#C7C3B9" opacity="0.7" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.southEastLane)} fill="#C7C3B9" opacity="0.7" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.peninsulaRoad)} fill="#A8A49A" opacity="0.72" />
              <circle
                cx={PENINSULA_CULDESAC[0]}
                cy={PENINSULA_CULDESAC[1]}
                r="7.5"
                fill="#A8A49A"
                opacity="0.78"
              />
              <circle
                cx={PENINSULA_CULDESAC[0]}
                cy={PENINSULA_CULDESAC[1]}
                r="3"
                fill="#FBF9F4"
              />
            </g>

            {/* Estate Ponds in the Open Valley (Zero Overlap with Plots) */}
            <g>
              {/* Left Primary Pond */}
              <path
                d="M 145 478 C 156 467, 178 470, 194 475 C 210 480, 222 487, 217 498 C 212 508, 192 509, 176 501 C 160 494, 138 489, 145 478 Z"
                fill="#5DA7DC"
                stroke="#438CC2"
                strokeWidth="1.2"
              />
              {/* Right Secondary Pond */}
              <path
                d="M 227 507 C 237 500, 256 504, 268 514 C 276 521, 267 531, 252 528 C 238 525, 220 515, 227 507 Z"
                fill="#5DA7DC"
                stroke="#438CC2"
                strokeWidth="1.2"
              />
              {/* Seasonal Stream Tail */}
              <path
                d="M 271 523 C 296 534, 324 544, 355 552"
                fill="none"
                stroke="#9BC6E4"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </g>

            {/* All 57 Interactive Plot Polygons */}
            {allPlots.map((plot) => {
              const pts = PLOT_POLYGONS[plot.plot_number];
              if (!pts) return null;

              const st = STATUS_STYLE[plot.status] || STATUS_STYLE.Available;
              const isMatched = filteredPlotNumbers.has(plot.plot_number);
              const isSelected = selectedPlot?.plot_number === plot.plot_number;
              const isHovered = hoveredPlotNumber === plot.plot_number;
              const [cx, cy] = centroid(pts);
              const isCompact = plot.plot_number >= 23 && plot.plot_number <= 30;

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
                    fill={isHovered ? st.hoverFill : st.fill}
                    stroke={isSelected || isHovered ? "#123123" : st.stroke}
                    strokeWidth={isSelected || isHovered ? 2.4 : 1.3}
                    strokeLinejoin="round"
                  />
                  <text
                    x={cx}
                    y={st.sub ? cy - 1.5 : cy + 3.5}
                    textAnchor="middle"
                    fill={st.text}
                    fontSize={isCompact ? "9.5" : "10.5"}
                    fontWeight="700"
                  >
                    {plot.plot_number}
                  </text>
                  {st.sub && (
                    <text
                      x={cx}
                      y={cy + 8}
                      textAnchor="middle"
                      fill={st.text}
                      fontSize={isCompact ? "5.5" : "6.2"}
                      fontWeight="600"
                    >
                      {st.sub}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Geographic Orientation Labels */}
            <text x="86" y="168" fill="#5D645E" fontSize="10" fontWeight="500">
              Boulevard entrance
            </text>
            <text x="92" y="346" fill="#5D645E" fontSize="10.5" fontWeight="500">
              Tea farms
            </text>
            <text x="108" y="476" fill="#5D645E" fontSize="10" fontWeight="500">
              Ponds
            </text>
            <text x="536" y="376" fill="#5D645E" fontSize="10.5" fontWeight="500">
              Nairobi view
            </text>

            {/* Compass Rose (Bottom Right) */}
            <g transform="translate(604, 650)">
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
              <span>{hoveredPlot.area_sqm.toLocaleString()} sqm</span>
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
