import React, { useEffect, useState } from "react";
import { X, CheckCircle2, AlertCircle, MapPin, Maximize2, Sparkles } from "lucide-react";
import { Plot } from "../types";
import { formatKES, submitEnquiry } from "../api";

interface PlotModalProps {
  plot: Plot | null;
  initialMessage?: string;
  onClose: () => void;
}

export const PlotModal: React.FC<PlotModalProps> = ({
  plot,
  initialMessage = "",
  onClose,
}) => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredContact, setPreferredContact] = useState("WhatsApp");
  const [message, setMessage] = useState(initialMessage);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setMessage(initialMessage);
    setSuccessMsg(null);
    setErrorMsg(null);
  }, [plot?.plot_number, initialMessage]);

  if (!plot) return null;

  const isSold = plot.status === "Sold";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!plot) return;
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await submitEnquiry({
        plot_number: plot.plot_number,
        full_name: fullName,
        email,
        phone,
        preferred_contact: preferredContact,
        message,
      });
      setSuccessMsg(res.message);
      setFullName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to submit enquiry");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="plot-modal-title"
    >
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-alabaster shadow-2xl border border-forest-900/10">
        <div className="sticky top-0 z-10 flex items-center justify-between bg-[#123123] text-alabaster px-6 py-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-amber-200/80">
              {plot.collection} Collection
            </p>
            <h2 id="plot-modal-title" className="font-serif text-3xl font-medium">
              Plot {plot.plot_number}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close plot details"
            className="rounded-full p-2 text-alabaster/80 hover:bg-white/10 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-white p-3.5 border border-forest-900/10">
              <p className="text-[11px] uppercase tracking-wider text-forest-800/60">Status</p>
              <p className="mt-1 font-semibold text-forest-950">{plot.status}</p>
            </div>
            <div className="rounded-xl bg-white p-3.5 border border-forest-900/10">
              <p className="text-[11px] uppercase tracking-wider text-forest-800/60">Guide Price</p>
              <p className="mt-1 font-semibold text-forest-950">{formatKES(plot.price_kes)}</p>
            </div>
            <div className="col-span-2 sm:col-span-1 rounded-xl bg-white p-3.5 border border-forest-900/10">
              <p className="text-[11px] uppercase tracking-wider text-forest-800/60 flex items-center gap-1">
                <Maximize2 className="w-3 h-3" /> Size
              </p>
              <p className="mt-1 font-semibold text-forest-950">
                {plot.area_sqm.toLocaleString()} sqm
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm leading-relaxed text-forest-900/80">{plot.description}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              {plot.features.split(",").map((feat) => (
                <span
                  key={feat}
                  className="inline-flex items-center gap-1 rounded-full bg-forest-100 px-3 py-1 text-xs font-medium text-forest-900"
                >
                  <Sparkles className="w-3 h-3 text-gold" />
                  {feat.trim()}
                </span>
              ))}
            </div>
          </div>

          <hr className="border-forest-900/10" />

          <div>
            <h3 className="font-serif text-2xl font-medium text-forest-950 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-gold" />
              Enquire About Plot {plot.plot_number}
            </h3>

            {isSold ? (
              <div className="mt-4 rounded-xl bg-stone-200/80 p-4 text-sm text-forest-900 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-stone-700 shrink-0 mt-0.5" />
                <p>
                  This plot has been sold. Select any available parcel on the master plan to
                  schedule a private viewing in Limuru.
                </p>
              </div>
            ) : successMsg ? (
              <div className="mt-4 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Enquiry Recorded</p>
                  <p className="mt-1">{successMsg}</p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                {errorMsg && (
                  <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-800 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-forest-900/70 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Jane Wanjiku"
                      className="w-full rounded-lg border border-forest-900/20 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-forest-900/70 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="jane@example.com"
                      className="w-full rounded-lg border border-forest-900/20 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-forest-900/70 mb-1">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+254 712 345 678"
                      className="w-full rounded-lg border border-forest-900/20 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-forest-900/70 mb-1">
                      Preferred Contact
                    </label>
                    <select
                      value={preferredContact}
                      onChange={(e) => setPreferredContact(e.target.value)}
                      className="w-full rounded-lg border border-forest-900/20 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                    >
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="Phone">Phone Call</option>
                      <option value="Email">Email</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-forest-900/70 mb-1">
                    Notes, Payment Plan, or Site Visit Date
                  </label>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="I would like to arrange a site visit this Saturday morning..."
                    className="w-full rounded-lg border border-forest-900/20 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-lg bg-[#123123] py-3 text-sm font-semibold text-alabaster hover:bg-forest-800 transition disabled:opacity-60"
                >
                  {submitting
                    ? "Verifying Availability & Submitting..."
                    : `Submit Enquiry for Plot ${plot.plot_number}`}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
