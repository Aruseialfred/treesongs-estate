import React from "react";
import { X, Trash2, ArrowRight } from "lucide-react";
import { Plot } from "../types";
import { formatKES } from "../api";

interface ComparePlotsModalProps {
  plots: Plot[];
  onRemove: (plotNumber: number) => void;
  onSelectForEnquiry: (plot: Plot) => void;
  onClose: () => void;
}

function pricePerSqm(plot: Plot): string {
  if (!plot.price_kes || plot.price_kes <= 0 || !plot.area_sqm) {
    return "On enquiry";
  }
  return `KES ${Math.round(plot.price_kes / plot.area_sqm).toLocaleString()} / sqm`;
}

export const ComparePlotsModal: React.FC<ComparePlotsModalProps> = ({
  plots,
  onRemove,
  onSelectForEnquiry,
  onClose,
}) => {
  if (plots.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2118]/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl border border-stone-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between bg-[#123123] text-white px-6 py-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#D9B146]">
              Side-by-Side Comparison
            </p>
            <h2 id="compare-modal-title" className="font-serif text-2xl sm:text-3xl font-normal">
              Comparing {plots.length} Selected {plots.length === 1 ? "Plot" : "Plots"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="rounded-full p-2 text-white/80 hover:bg-white/10 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200">
                <th className="py-3 pr-4 text-xs uppercase tracking-wider text-stone-500 w-36">
                  Attribute
                </th>
                {plots.map((plot) => (
                  <th key={plot.plot_number} className="py-3 px-4 align-top">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif text-xl font-medium text-[#123123]">
                        Plot {plot.plot_number}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemove(plot.plot_number)}
                        title={`Remove Plot ${plot.plot_number}`}
                        className="rounded-md p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 text-xs sm:text-sm">
              <tr>
                <td className="py-3.5 pr-4 font-medium text-stone-500">Status</td>
                {plots.map((p) => (
                  <td key={p.plot_number} className="py-3.5 px-4 font-semibold text-forest-950">
                    {p.status}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium text-stone-500">Collection</td>
                {plots.map((p) => (
                  <td key={p.plot_number} className="py-3.5 px-4 text-stone-800">
                    {p.collection}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium text-stone-500">Guide Price</td>
                {plots.map((p) => (
                  <td key={p.plot_number} className="py-3.5 px-4 font-bold text-[#123123]">
                    {formatKES(p.price_kes)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium text-stone-500">Price / sqm</td>
                {plots.map((p) => (
                  <td key={p.plot_number} className="py-3.5 px-4 text-stone-700">
                    {pricePerSqm(p)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium text-stone-500">Plot Size</td>
                {plots.map((p) => (
                  <td key={p.plot_number} className="py-3.5 px-4 text-stone-700">
                    {p.area_sqm.toLocaleString()} sqm ({p.size_category})
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-medium text-stone-500">Highlights</td>
                {plots.map((p) => (
                  <td key={p.plot_number} className="py-3.5 px-4 text-stone-700">
                    {p.features}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 pr-4 font-medium text-stone-500">Next Step</td>
                {plots.map((p) => (
                  <td key={p.plot_number} className="py-4 px-4">
                    <button
                      type="button"
                      disabled={p.status === "Sold"}
                      onClick={() => {
                        onClose();
                        onSelectForEnquiry(p);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#123123] px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-800 transition disabled:opacity-40"
                    >
                      {p.status === "Sold" ? "Sold" : "Enquire"}
                      {p.status !== "Sold" && <ArrowRight className="w-3.5 h-3.5" />}
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
