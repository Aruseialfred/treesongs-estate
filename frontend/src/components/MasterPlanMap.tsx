import React, { useRef, useState } from "react";
import { Plus, Minus, Maximize2, Layers, FileImage, ExternalLink } from "lucide-react";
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

// Main estate tilted frame (+22 deg clockwise): +u runs east along boulevard, +v runs south along spine
const MAIN_COS = Math.cos((22 * Math.PI) / 180);
const MAIN_SIN = Math.sin((22 * Math.PI) / 180);
const MAIN_X0 = 360;
const MAIN_Y0 = 100;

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

// Southwest bungalow peninsula tilted frame (-36 deg): +p runs northeast, +q runs southeast
const PEN_COS = Math.cos((-36 * Math.PI) / 180);
const PEN_SIN = Math.sin((-36 * Math.PI) / 180);
const PEN_X0 = 32;
const PEN_Y0 = 592;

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

// Proportional 57-plot polygons aligned to the official Treesongs Master Plan
const PLOT_POLYGONS: Record<number, Pt[]> = {
  // --- Southwest Bungalow Cluster (Plots 1-9) ---
  5: [toPen(9, 10), toPen(34, 0), toPen(34, 34), toPen(0, 34)],
  7: penRect(36.5, 0, 70.5, 34),
  6: penRect(73, 0, 107, 34),
  8: penRect(109.5, 0, 143.5, 34),

  4: penRect(0, 40, 34, 74),
  3: penRect(36.5, 40, 70.5, 74),
  2: penRect(73, 40, 107, 74),
  1: penRect(109.5, 40, 143.5, 74),

  // Plot 9 tucked directly along the eastern edge of Plots 8 and 1 down to the cul-de-sac
  9: [
    toPen(146.5, 0),
    [248, 532],
    toPen(146.5, 72),
  ],

  // --- Main Estate: West of Central Spine, North of Boulevard ---
  42: mainPoly([[-124, 2], [-92, 0], [-92, 38], [-129, 38]]),
  43: mainRect(-89.5, 0, -49, 38),
  44: mainRect(-46.5, 0, -6, 38),

  41: mainRect(-130, 46, -92, 84),
  40: mainRect(-89.5, 46, -49, 84),
  39: mainRect(-46.5, 46, -6, 84),

  36: mainRect(-131, 86.5, -92, 124.5),
  37: mainRect(-89.5, 86.5, -49, 124.5),
  38: mainRect(-46.5, 86.5, -6, 124.5),

  35: mainRect(-132, 132.5, -92, 170.5),
  34: mainRect(-89.5, 132.5, -49, 170.5),
  33: mainRect(-46.5, 132.5, -6, 170.5),

  // --- Main Estate: West of Central Spine, South of Boulevard ---
  12: mainRect(-132, 184.5, -92, 222.5),
  11: mainRect(-89.5, 184.5, -49, 222.5),
  10: mainRect(-46.5, 184.5, -6, 222.5),

  13: mainRect(-131, 230.5, -92, 268.5),
  14: mainRect(-89.5, 230.5, -49, 268.5),
  15: mainRect(-46.5, 230.5, -6, 268.5),

  18: mainRect(-129, 271, -92, 309),
  17: mainRect(-89.5, 271, -49, 309),
  16: mainRect(-46.5, 271, -6, 309),

  19: mainPoly([[-127, 317], [-68, 317], [-68, 378], [-123, 370]]),
  20: mainPoly([[-65.5, 317], [-6, 317], [-6, 378], [-65.5, 378]]),

  // --- Main Estate: East of Central Spine, North of Boulevard ---
  57: mainPoly([[6, -6], [60, -12], [60, 44], [6, 44]]),
  56: mainPoly([[62.5, -12], [116.5, -12], [116.5, 44], [62.5, 44]]),
  55: mainPoly([[119, -11], [156, 2], [174, 28], [169, 44], [119, 44]]),

  51: mainRect(6, 52, 44, 88),
  52: mainRect(46.5, 52, 84.5, 88),
  53: mainRect(87, 52, 125, 88),
  54: mainPoly([[127.5, 52], [167, 52], [160, 88], [127.5, 88]]),

  50: mainRect(6, 90.5, 52, 126.5),
  49: mainRect(54.5, 90.5, 100.5, 126.5),
  48: mainPoly([[103, 90.5], [159, 90.5], [151, 126.5], [103, 126.5]]),

  // Plots 45, 46, 47 directly ABOVE the main boulevard (aligned with 35, 34, 33)
  45: mainRect(6, 134.5, 50, 170.5),
  46: mainRect(52.5, 134.5, 96.5, 170.5),
  47: mainPoly([[99, 134.5], [149, 134.5], [143, 170.5], [99, 170.5]]),

  // --- Main Estate: East of Central Spine, South of Boulevard ---
  32: mainRect(6, 184.5, 70, 222.5),
  31: mainPoly([[72.5, 184.5], [141, 184.5], [137, 222.5], [72.5, 222.5]]),

  // Full, equal-area half-acre plots (30-27 and 26-23)
  30: mainRect(6, 230.5, 36.5, 278.5),
  29: mainRect(39, 230.5, 69.5, 278.5),
  28: mainRect(72, 230.5, 102.5, 278.5),
  27: mainPoly([[105, 230.5], [136.5, 230.5], [132.5, 278.5], [105, 278.5]]),

  26: mainRect(6, 281, 35, 329),
  25: mainRect(37.5, 281, 66.5, 329),
  24: mainRect(69, 281, 98, 329),
  23: mainPoly([[100.5, 281], [132, 281], [126, 329], [100.5, 329]]),

  // Full-acre waterfront plots beside the pond valley
  21: mainPoly([[6, 337], [56, 337], [56, 405], [18, 403], [6, 391]]),
  22: mainPoly([[58.5, 337], [124, 337], [106, 405], [58.5, 405]]),
};

// Exact internal roads matching the official Treesongs Master Plan
const ROAD_POLYGONS = {
  // Primary entrance boulevard running continuously across both sides
  boulevard: mainRect(-182, 171.5, 142, 183.5),
  // Central spine ending cleanly where East Road 4 meets Plots 21-22
  spine: mainRect(-5, 0, 5, 336),

  // West-side access lanes
  westLane1: mainRect(-129, 39, -5, 45),
  westLane2: mainRect(-131, 125.5, -5, 131.5),
  westLane3: mainRect(-131, 223.5, -5, 229.5),
  westLane4: mainRect(-128, 310, -5, 316),

  // East-side access lanes
  eastLane1: mainRect(5, 45, 168, 51),
  eastLane2: mainRect(5, 127.5, 150, 133.5),
  eastLane3: mainRect(5, 223.5, 136.5, 229.5),
  eastLane4: mainRect(5, 330, 125, 336),

  // Bungalow cluster inner lane and southeastern cul-de-sac road
  peninsulaInnerLane: penRect(0, 34.5, 144, 39.5),
  peninsulaRoad: penRect(-12, 74.5, 150, 82.5),
};

const PENINSULA_CULDESAC = toPen(152, 78.5);
const VALLEY_WEST_TOP = toMain(-123, 370);
const VALLEY_WEST_BOT = toPen(109.5, 0);
const VALLEY_EAST_TOP = toMain(106, 405);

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
          <Layers className="w-3.5 h-3.5" /> Interactive Plots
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
            viewBox="0 25 585 660"
            className="w-full h-full max-h-[640px]"
            role="img"
            aria-label="Interactive 57-Plot Master Plan of Treesongs Estate Limuru"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: "center center",
              transition: dragging ? "none" : "transform 180ms ease-out",
            }}
          >
            {/* Subtle Valley Perimeter Edges */}
            <path
              d={`M ${VALLEY_WEST_TOP[0]} ${VALLEY_WEST_TOP[1]} L ${VALLEY_WEST_BOT[0]} ${VALLEY_WEST_BOT[1]} M ${VALLEY_EAST_TOP[0]} ${VALLEY_EAST_TOP[1]} L 248 532`}
              stroke="#DDD7C8"
              strokeWidth="1.2"
              strokeDasharray="4 4"
              fill="none"
            />

            {/* Internal Roads & Boulevard */}
            <g>
              <polygon points={toPointsAttr(ROAD_POLYGONS.spine)} fill="#C4C0B6" opacity="0.8" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.westLane1)} fill="#D0CCC2" opacity="0.8" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.westLane2)} fill="#D0CCC2" opacity="0.8" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.westLane3)} fill="#D0CCC2" opacity="0.8" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.westLane4)} fill="#D0CCC2" opacity="0.8" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.eastLane1)} fill="#D0CCC2" opacity="0.8" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.eastLane2)} fill="#D0CCC2" opacity="0.8" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.eastLane3)} fill="#D0CCC2" opacity="0.8" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.eastLane4)} fill="#D0CCC2" opacity="0.8" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.boulevard)} fill="#8E8B82" opacity="0.82" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.peninsulaInnerLane)} fill="#D0CCC2" opacity="0.8" />
              <polygon points={toPointsAttr(ROAD_POLYGONS.peninsulaRoad)} fill="#A4A096" opacity="0.82" />
              <circle
                cx={PENINSULA_CULDESAC[0]}
                cy={PENINSULA_CULDESAC[1]}
                r="7.2"
                fill="#A4A096"
                opacity="0.85"
              />
              <circle
                cx={PENINSULA_CULDESAC[0]}
                cy={PENINSULA_CULDESAC[1]}
                r="3"
                fill="#FBF9F4"
              />
            </g>

            {/* Estate Ponds Nestled Cleanly in the Valley (Exact Master Plan Placement) */}
            <g>
              <path
                d="M 124 464 C 132 454, 150 457, 165 461 C 180 465, 190 471, 185 480 C 180 489, 162 490, 148 483 C 134 477, 118 473, 124 464 Z"
                fill="#5DA7DC"
                stroke="#438CC2"
                strokeWidth="1.2"
              />
              <path
                d="M 194 491 C 202 485, 220 489, 231 497 C 238 503, 230 512, 217 510 C 204 507, 188 498, 194 491 Z"
                fill="#5DA7DC"
                stroke="#438CC2"
                strokeWidth="1.2"
              />
              <path
                d="M 234 506 C 258 516, 286 525, 318 532"
                fill="none"
                stroke="#9BC6E4"
                strokeWidth="1.8"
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
                    fontSize={isCompact ? "9.8" : "10.5"}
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
                      fontSize={isCompact ? "5.6" : "6.2"}
                      fontWeight="600"
                    >
                      {st.sub}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Geographic Orientation Labels */}
            <text x="58" y="176" fill="#5D645E" fontSize="10" fontWeight="500">
              Boulevard entrance
            </text>
            <text x="64" y="348" fill="#5D645E" fontSize="10.5" fontWeight="500">
              Tea farms
            </text>
            <text x="72" y="468" fill="#5D645E" fontSize="10" fontWeight="500">
              Ponds
            </text>
            <text x="454" y="392" fill="#5D645E" fontSize="10.5" fontWeight="500">
              Nairobi view
            </text>

            {/* Compass Rose (Bottom Right) */}
            <g transform="translate(528, 620)">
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
