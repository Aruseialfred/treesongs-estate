import React, { useRef, useState } from "react";
import { Plus, Minus, Maximize2 } from "lucide-react";
import { Plot } from "../types";
import { formatKES } from "../api";

interface MasterPlanMapProps {
  allPlots: Plot[];
  filteredPlotNumbers: Set<number>;
  selectedPlot: Plot | null;
  hoveredPlotNumber: number | null;
  onHoverPlot: (plotNumber: number | null) => void;
  onSelectPlot: (plot: Plot) => void;
}

interface PlotShape {
  x: number;
  y: number;
  w: number;
  h: number;
  group: "main" | "peninsula";
}

const PLOT_SHAPES: Record<number, PlotShape> = {
  // Southwest Bungalow Peninsula (Plots 1-9)
  5: { x: 64, y: 530, w: 42, h: 44, group: "peninsula" },
  7: { x: 110, y: 530, w: 42, h: 44, group: "peninsula" },
  6: { x: 156, y: 530, w: 42, h: 44, group: "peninsula" },
  8: { x: 202, y: 530, w: 42, h: 44, group: "peninsula" },
  9: { x: 256, y: 536, w: 54, h: 38, group: "peninsula" },
  4: { x: 80, y: 580, w: 42, h: 42, group: "peninsula" },
  3: { x: 126, y: 580, w: 42, h: 42, group: "peninsula" },
  2: { x: 172, y: 580, w: 42, h: 42, group: "peninsula" },
  1: { x: 218, y: 580, w: 46, h: 42, group: "peninsula" },

  // Main Estate — West of Central Spine
  42: { x: 242, y: 50, w: 40, h: 46, group: "main" },
  43: { x: 286, y: 50, w: 40, h: 46, group: "main" },
  44: { x: 330, y: 50, w: 38, h: 46, group: "main" },

  41: { x: 236, y: 100, w: 42, h: 44, group: "main" },
  40: { x: 282, y: 100, w: 42, h: 44, group: "main" },
  39: { x: 328, y: 100, w: 40, h: 44, group: "main" },

  36: { x: 232, y: 148, w: 44, h: 44, group: "main" },
  37: { x: 280, y: 148, w: 44, h: 44, group: "main" },
  38: { x: 328, y: 148, w: 40, h: 44, group: "main" },

  35: { x: 230, y: 196, w: 44, h: 44, group: "main" },
  34: { x: 278, y: 196, w: 46, h: 44, group: "main" },
  33: { x: 328, y: 196, w: 40, h: 44, group: "main" },

  12: { x: 230, y: 266, w: 44, h: 44, group: "main" },
  11: { x: 278, y: 266, w: 46, h: 44, group: "main" },
  10: { x: 328, y: 266, w: 40, h: 44, group: "main" },

  13: { x: 234, y: 326, w: 42, h: 44, group: "main" },
  14: { x: 280, y: 326, w: 44, h: 44, group: "main" },
  15: { x: 328, y: 326, w: 40, h: 44, group: "main" },

  18: { x: 236, y: 374, w: 42, h: 44, group: "main" },
  17: { x: 282, y: 374, w: 42, h: 44, group: "main" },
  16: { x: 328, y: 374, w: 40, h: 44, group: "main" },

  19: { x: 244, y: 422, w: 60, h: 62, group: "main" },
  20: { x: 308, y: 422, w: 60, h: 62, group: "main" },

  // Main Estate — East of Central Spine
  57: { x: 394, y: 50, w: 54, h: 76, group: "main" },
  56: { x: 452, y: 50, w: 54, h: 76, group: "main" },
  55: { x: 510, y: 50, w: 58, h: 76, group: "main" },

  51: { x: 394, y: 142, w: 38, h: 46, group: "main" },
  52: { x: 436, y: 142, w: 38, h: 46, group: "main" },
  53: { x: 478, y: 142, w: 38, h: 46, group: "main" },
  54: { x: 520, y: 142, w: 40, h: 46, group: "main" },

  50: { x: 394, y: 192, w: 44, h: 48, group: "main" },
  49: { x: 442, y: 192, w: 44, h: 48, group: "main" },
  48: { x: 490, y: 192, w: 50, h: 48, group: "main" },

  45: { x: 394, y: 266, w: 46, h: 46, group: "main" },
  46: { x: 444, y: 266, w: 46, h: 46, group: "main" },
  47: { x: 494, y: 266, w: 48, h: 46, group: "main" },

  32: { x: 394, y: 328, w: 58, h: 38, group: "main" },
  31: { x: 456, y: 328, w: 60, h: 38, group: "main" },

  30: { x: 394, y: 370, w: 32, h: 48, group: "main" },
  29: { x: 430, y: 370, w: 32, h: 48, group: "main" },
  28: { x: 466, y: 370, w: 32, h: 48, group: "main" },
  27: { x: 502, y: 370, w: 34, h: 48, group: "main" },

  26: { x: 394, y: 422, w: 30, h: 48, group: "main" },
  25: { x: 428, y: 422, w: 32, h: 48, group: "main" },
  24: { x: 464, y: 422, w: 32, h: 48, group: "main" },
  23: { x: 500, y: 422, w: 32, h: 48, group: "main" },

  21: { x: 394, y: 474, w: 54, h: 62, group: "main" },
  22: { x: 452, y: 474, w: 56, h: 62, group: "main" },
};

const STATUS_STYLE: Record<
  string,
  { fill: string; hoverFill: string; stroke: string; text: string; sub: string }
> = {
  Available: {
    fill: "#87B08A",
    hoverFill: "#6B9970",
    stroke: "#F7F6F1",
    text: "#183022",
    sub: "",
  },
  Booked: {
    fill: "#E5AB5B",
    hoverFill: "#D4933B",
    stroke: "#F7F6F1",
    text: "#3B2408",
    sub: "Booked",
  },
  Reserved: {
    fill: "#EAD56B",
    hoverFill: "#DEC344",
    stroke: "#F7F6F1",
    text: "#3B3107",
    sub: "Reserved",
  },
  Sold: {
    fill: "#C43B3B",
    hoverFill: "#A92E2E",
    stroke: "#F7F6F1",
    text: "#FFFFFF",
    sub: "Sold",
  },
  "To be developed": {
    fill: "#8CAACE",
    hoverFill: "#7194BF",
    stroke: "#F7F6F1",
    text: "#162C46",
    sub: "To develop",
  },
};

export const MasterPlanMap: React.FC<MasterPlanMapProps> = ({
  allPlots,
  filteredPlotNumbers,
  selectedPlot,
  hoveredPlotNumber,
  onHoverPlot,
  onSelectPlot,
}) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragOrigin = useRef({ x: 0, y: 0 });

  const hoveredPlot =
    hoveredPlotNumber !== null
      ? allPlots.find((p) => p.plot_number === hoveredPlotNumber) || null
      : null;

  const mainPlots = allPlots.filter((p) => PLOT_SHAPES[p.plot_number]?.group === "main");
  const peninsulaPlots = allPlots.filter((p) => PLOT_SHAPES[p.plot_number]?.group === "peninsula");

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

  function resetView() {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }

  function renderParcel(plot: Plot, counterAngle: number) {
    const shape = PLOT_SHAPES[plot.plot_number];
    if (!shape) return null;

    const st = STATUS_STYLE[plot.status] || STATUS_STYLE.Available;
    const isMatched = filteredPlotNumbers.has(plot.plot_number);
    const isSelected = selectedPlot?.plot_number === plot.plot_number;
    const isHovered = hoveredPlotNumber === plot.plot_number;
    const cx = shape.x + shape.w / 2;
    const cy = shape.y + shape.h / 2;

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
        style={{ opacity: isMatched ? 1 : 0.22 }}
      >
        <rect
          x={shape.x}
          y={shape.y}
          width={shape.w}
          height={shape.h}
          rx="2.5"
          fill={isHovered ? st.hoverFill : st.fill}
          stroke={isSelected || isHovered ? "#123123" : st.stroke}
          strokeWidth={isSelected || isHovered ? 2.4 : 1.4}
        />
        <g transform={`rotate(${counterAngle} ${cx} ${cy})`}>
          <text
            x={cx}
            y={st.sub ? cy - 2 : cy + 4}
            textAnchor="middle"
            fill={st.text}
            fontSize="11"
            fontWeight="700"
          >
            {plot.plot_number}
          </text>
          {st.sub && (
            <text
              x={cx}
              y={cy + 9}
              textAnchor="middle"
              fill={st.text}
              fontSize="6.5"
              fontWeight="600"
            >
              {st.sub}
            </text>
          )}
        </g>
      </g>
    );
  }

  return (
    <div className="relative rounded-xl border border-stone-200 bg-[#FBF9F4] overflow-hidden select-none h-[640px] flex flex-col">
      {/* Zoom & Reset Controls */}
      <div className="absolute top-3.5 left-3.5 z-20 flex flex-col rounded-lg border border-stone-200 bg-white shadow-sm overflow-hidden">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.25).toFixed(2)))}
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
              const next = Math.max(1, +(z - 0.25).toFixed(2));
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

      {/* Interactive SVG Canvas */}
      <div
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stopDrag}
        onMouseLeave={stopDrag}
        className={`flex-1 w-full h-full flex items-center justify-center overflow-hidden ${
          zoom > 1 ? (dragging ? "cursor-grabbing" : "cursor-grab") : "cursor-default"
        }`}
      >
        <svg
          viewBox="0 0 700 690"
          className="w-full h-full max-h-[640px]"
          role="img"
          aria-label="Interactive 57-Plot Master Plan of Treesongs Estate Limuru"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: "center center",
            transition: dragging ? "none" : "transform 180ms ease-out",
          }}
        >
          {/* Main Estate Tilted Block (+19 deg) */}
          <g transform="rotate(19 390 290)">
            {/* Subtle Estate Perimeter Ground */}
            <rect
              x="220"
              y="40"
              width="358"
              height="506"
              rx="14"
              fill="#EFECE2"
              opacity="0.65"
            />

            {/* Boulevard Entrance Road */}
            <rect x="145" y="246" width="420" height="14" rx="4" fill="#9E9B92" opacity="0.65" />

            {/* Central North-South Spine Road */}
            <rect x="373" y="45" width="15" height="495" rx="4" fill="#A9A59B" opacity="0.65" />

            {/* Internal Cross Roads */}
            <rect x="225" y="313" width="320" height="8" rx="3" fill="#B5B1A7" opacity="0.6" />
            <rect x="385" y="130" width="182" height="7" rx="3" fill="#B5B1A7" opacity="0.6" />

            {/* Main Estate Plots 10-57 */}
            {mainPlots.map((plot) => renderParcel(plot, -19))}
          </g>

          {/* Estate Ponds & Seasonal Stream */}
          <g>
            <path
              d="M 192 500 C 206 490, 232 494, 240 508 C 246 518, 232 530, 214 526 C 198 522, 184 510, 192 500 Z"
              fill="#9CC3DB"
              stroke="#79AAC9"
              strokeWidth="1.2"
            />
            <path
              d="M 254 518 C 266 512, 286 520, 288 532 C 290 542, 274 544, 260 536 C 250 530, 246 522, 254 518 Z"
              fill="#9CC3DB"
              stroke="#79AAC9"
              strokeWidth="1.2"
            />
            <path
              d="M 288 532 C 315 544, 345 552, 378 558"
              fill="none"
              stroke="#9CC3DB"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>

          {/* Southwest Bungalow Peninsula (-34 deg) */}
          <g transform="rotate(-34 195 595)">
            <rect
              x="54"
              y="522"
              width="264"
              height="118"
              rx="10"
              fill="#EFECE2"
              opacity="0.7"
            />
            {/* Southern Perimeter Road */}
            <rect x="42" y="628" width="248" height="10" rx="4" fill="#A9A59B" opacity="0.7" />
            {peninsulaPlots.map((plot) => renderParcel(plot, 34))}
          </g>

          {/* Geographic Orientation Labels */}
          <text x="155" y="218" fill="#5D645E" fontSize="10" fontWeight="500">
            Boulevard entrance
          </text>
          <text x="108" y="366" fill="#5D645E" fontSize="10.5" fontWeight="500">
            Tea farms
          </text>
          <text x="154" y="492" fill="#5D645E" fontSize="10" fontWeight="500">
            Ponds
          </text>
          <text x="546" y="362" fill="#5D645E" fontSize="10.5" fontWeight="500">
            Nairobi view
          </text>

          {/* Compass Rose (Bottom Right) */}
          <g transform="translate(646, 622)">
            <circle cx="0" cy="0" r="17" fill="none" stroke="#4D544E" strokeWidth="1.2" />
            <line x1="0" y1="-23" x2="0" y2="17" stroke="#4D544E" strokeWidth="1.1" />
            <polygon points="0,-24 -4,-15 4,-15" fill="#183022" />
            <text x="0" y="-28" textAnchor="middle" fill="#183022" fontSize="10" fontWeight="700">
              N
            </text>
          </g>
        </svg>
      </div>

      {/* Floating Hover Summary Bar */}
      {hoveredPlot && (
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
      )}
    </div>
  );
};
