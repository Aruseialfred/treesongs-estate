import React, { useState } from "react";
import { Plot } from "../types";
import { formatKES } from "../api";

interface MasterPlanMapProps {
  allPlots: Plot[];
  filteredPlotNumbers: Set<number>;
  selectedPlot: Plot | null;
  onSelectPlot: (plot: Plot) => void;
}

const STATUS_STYLE: Record<
  string,
  { fill: string; stroke: string; text: string; tag: string }
> = {
  Available: { fill: "#2C523A", stroke: "#172B1E", text: "#FFFFFF", tag: "AV" },
  Booked: { fill: "#B39252", stroke: "#7A602C", text: "#FFFFFF", tag: "BK" },
  Reserved: { fill: "#C97A40", stroke: "#8C4D1F", text: "#FFFFFF", tag: "RS" },
  Sold: { fill: "#5C635E", stroke: "#383D3A", text: "#E5E7EB", tag: "SD" },
  "To be developed": { fill: "#DCE4DE", stroke: "#788C7E", text: "#1F3B29", tag: "TD" },
};

export const MasterPlanMap: React.FC<MasterPlanMapProps> = ({
  allPlots,
  filteredPlotNumbers,
  selectedPlot,
  onSelectPlot,
}) => {
  const [hovered, setHovered] = useState<Plot | null>(null);

  return (
    <div className="relative rounded-2xl border border-forest-900/10 bg-[#EDF1EC] p-3 sm:p-5 shadow-inner overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3 text-xs text-forest-900/80">
        <div className="flex flex-wrap items-center gap-3">
          {Object.entries(STATUS_STYLE).map(([status, st]) => (
            <span key={status} className="inline-flex items-center gap-1.5 font-medium">
              <span
                className="inline-flex items-center justify-center w-5 h-4 rounded text-[9px] font-bold border"
                style={{ backgroundColor: st.fill, borderColor: st.stroke, color: st.text }}
              >
                {st.tag}
              </span>
              {status}
            </span>
          ))}
        </div>
        <span className="text-[11px] uppercase tracking-widest text-forest-800/70">
          Click or Tab + Enter to inspect plot
        </span>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox="0 0 1000 660"
          className="w-full min-w-[680px] h-auto select-none"
          role="img"
          aria-label="Interactive 57-Plot Master Plan of Treesongs Estate Limuru"
        >
          <rect x="0" y="0" width="1000" height="660" rx="18" fill="#E3EAE2" />

          <rect x="0" y="0" width="84" height="660" rx="14" fill="#C4D6BF" />
          <text
            x="42"
            y="330"
            textAnchor="middle"
            transform="rotate(-90 42 330)"
            fill="#2C523A"
            fontSize="13"
            fontWeight="600"
            letterSpacing="4"
          >
            NEIGHBOURING TEA FARMS (WEST)
          </text>

          <rect x="920" y="0" width="80" height="660" rx="14" fill="#D9E2DA" />
          <text
            x="960"
            y="330"
            textAnchor="middle"
            transform="rotate(90 960 330)"
            fill="#2C523A"
            fontSize="13"
            fontWeight="600"
            letterSpacing="4"
          >
            NAIROBI CITY VIEW (EAST)
          </text>

          <ellipse cx="222" cy="112" rx="44" ry="38" fill="#9BC1C7" stroke="#6E9CA3" strokeWidth="2" />
          <ellipse cx="236" cy="144" rx="22" ry="16" fill="#8BB5BC" />
          <text x="222" y="116" textAnchor="middle" fill="#18434A" fontSize="11" fontWeight="700">
            PONDS
          </text>

          <rect x="268" y="294" width="654" height="48" rx="12" fill="#D5D0C3" stroke="#B6AFA0" strokeWidth="1.5" />
          <line x1="280" y1="318" x2="905" y2="318" stroke="#F7F5F0" strokeDasharray="10 8" strokeWidth="2" />
          <text x="585" y="313" textAnchor="middle" fill="#3D4A3F" fontSize="11" fontWeight="700" letterSpacing="3">
            TREE-LINED ENTRANCE BOULEVARD & GREEN CORRIDOR
          </text>
          <rect x="855" y="298" width="62" height="40" rx="6" fill="#172B1E" />
          <text x="886" y="322" textAnchor="middle" fill="#F7F5F0" fontSize="9.5" fontWeight="700">
            GATE
          </text>

          <g transform="translate(888, 30)">
            <circle cx="0" cy="0" r="16" fill="#F7F5F0" stroke="#1F3B29" strokeWidth="1.5" />
            <text x="0" y="4" textAnchor="middle" fill="#172B1E" fontSize="11" fontWeight="800">
              N
            </text>
          </g>

          {allPlots.map((plot) => {
            const st = STATUS_STYLE[plot.status] || STATUS_STYLE.Available;
            const isMatched = filteredPlotNumbers.has(plot.plot_number);
            const isSelected = selectedPlot?.plot_number === plot.plot_number;

            return (
              <g
                key={plot.plot_number}
                role="button"
                tabIndex={0}
                aria-label={`Plot ${plot.plot_number}, ${plot.collection}, ${plot.status}, ${formatKES(plot.price_kes)}`}
                onClick={() => onSelectPlot(plot)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectPlot(plot);
                  }
                }}
                onMouseEnter={() => setHovered(plot)}
                onMouseLeave={() => setHovered(null)}
                className="cursor-pointer transition-opacity duration-200 focus:outline-none"
                style={{ opacity: isMatched ? 1 : 0.2 }}
              >
                <rect
                  x={plot.map_x}
                  y={plot.map_y}
                  width={plot.map_w}
                  height={plot.map_h}
                  rx="7"
                  fill={st.fill}
                  stroke={isSelected ? "#D9B25F" : st.stroke}
                  strokeWidth={isSelected ? 3.5 : 1.5}
                />
                <text
                  x={plot.map_x + plot.map_w / 2}
                  y={plot.map_y + plot.map_h / 2 - 2}
                  textAnchor="middle"
                  fill={st.text}
                  fontSize="13"
                  fontWeight="700"
                >
                  {plot.plot_number}
                </text>
                <text
                  x={plot.map_x + plot.map_w / 2}
                  y={plot.map_y + plot.map_h / 2 + 13}
                  textAnchor="middle"
                  fill={st.text}
                  fontSize="8.5"
                  opacity="0.9"
                >
                  {plot.status === "Available"
                    ? formatKES(plot.price_kes).replace("KES ", "")
                    : st.tag}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {hovered && (
        <div className="pointer-events-none mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-forest-950 text-alabaster px-4 py-2.5 text-xs shadow-lg">
          <div className="flex items-center gap-3">
            <span className="font-serif text-base font-semibold">Plot {hovered.plot_number}</span>
            <span className="rounded-full bg-white/15 px-2.5 py-0.5">{hovered.collection}</span>
            <span className="rounded-full bg-gold/25 text-amber-200 px-2.5 py-0.5">{hovered.status}</span>
          </div>
          <div className="flex items-center gap-4">
            <span>{hovered.area_sqm.toLocaleString()} sqm ({hovered.size_category})</span>
            <span className="font-semibold text-amber-200">{formatKES(hovered.price_kes)}</span>
          </div>
        </div>
      )}
    </div>
  );
};
