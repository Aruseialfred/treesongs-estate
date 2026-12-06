import React, { useEffect, useState } from "react";
import { ShieldCheck, KeyRound, LogOut, RefreshCw, ArrowLeft } from "lucide-react";
import { Enquiry, Plot } from "../types";
import {
  adminFetchEnquiries,
  adminUpdateEnquiry,
  adminUpdatePlot,
  formatKES,
  requestAdminMagicLink,
  verifyAdminToken,
} from "../api";

interface AdminPortalProps {
  plots: Plot[];
  initialToken: string | null;
  onExit: () => void;
  onPlotsChanged: () => void;
}

const STATUSES = ["Available", "Booked", "Reserved", "Sold", "To be developed"];
const LEAD_STATUSES = ["New", "Contacted", "Site Visit", "Closed"];

export const AdminPortal: React.FC<AdminPortalProps> = ({
  plots,
  initialToken,
  onExit,
  onPlotsChanged,
}) => {
  const [token, setToken] = useState<string | null>(
    () => initialToken || localStorage.getItem("treesongs_admin_token")
  );
  const [adminEmail, setAdminEmail] = useState("admin@treesongslimuru.local");
  const [authStatus, setAuthStatus] = useState<string | null>(null);
  const [devLink, setDevLink] = useState<string | null>(null);
  const [tab, setTab] = useState<"inventory" | "enquiries">("inventory");
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [savingPlot, setSavingPlot] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    verifyAdminToken(token)
      .then((res) => {
        localStorage.setItem("treesongs_admin_token", res.token);
        setAdminEmail(res.email);
        return adminFetchEnquiries(res.token);
      })
      .then((data) => setEnquiries(data.enquiries))
      .catch(() => {
        localStorage.removeItem("treesongs_admin_token");
        setToken(null);
      });
  }, [token]);

  async function handleRequestLink(e: React.FormEvent) {
    e.preventDefault();
    setAuthStatus(null);
    setDevLink(null);
    try {
      const res = await requestAdminMagicLink(adminEmail);
      setAuthStatus(res.message);
      if (res.dev_token) {
        setDevLink(res.dev_magic_link || null);
      }
    } catch (err) {
      setAuthStatus(err instanceof Error ? err.message : "Failed to send link");
    }
  }

  async function handleStatusChange(plotNumber: number, newStatus: string) {
    if (!token) return;
    setSavingPlot(plotNumber);
    try {
      await adminUpdatePlot(token, plotNumber, { status: newStatus });
      setFeedback(`Plot ${plotNumber} updated to "${newStatus}" and broadcasted live.`);
      onPlotsChanged();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSavingPlot(null);
    }
  }

  async function handlePriceChange(plotNumber: number, millions: string) {
    if (!token) return;
    const parsed = parseFloat(millions);
    if (isNaN(parsed) || parsed < 0) return;
    setSavingPlot(plotNumber);
    try {
      await adminUpdatePlot(token, plotNumber, { price_kes: Math.round(parsed * 1_000_000) });
      setFeedback(`Plot ${plotNumber} price updated live.`);
      onPlotsChanged();
    } finally {
      setSavingPlot(null);
    }
  }

  async function handleLeadUpdate(enquiryId: number, status: string) {
    if (!token) return;
    const updated = await adminUpdateEnquiry(token, enquiryId, status);
    setEnquiries((prev) => prev.map((e) => (e.id === enquiryId ? updated : e)));
  }

  function handleLogout() {
    localStorage.removeItem("treesongs_admin_token");
    setToken(null);
  }

  if (!token) {
    return (
      <div className="min-h-screen bg-alabaster flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl border border-forest-900/10">
          <button
            onClick={onExit}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-forest-800 hover:text-forest-950 mb-6"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Public Estate Site
          </button>

          <div className="flex items-center gap-3 mb-4">
            <div className="rounded-xl bg-forest-900 p-2.5 text-alabaster">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-semibold">Passwordless Admin Portal</h1>
              <p className="text-xs text-forest-900/60">Treesongs Estate Sales Operations</p>
            </div>
          </div>

          <form onSubmit={handleRequestLink} className="space-y-4 mt-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-900/70 mb-1.5">
                Authorized Admin Email
              </label>
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="w-full rounded-lg border border-forest-900/20 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-forest-900 py-3 text-sm font-semibold text-alabaster hover:bg-forest-800 transition"
            >
              Send Magic Sign-In Link
            </button>
          </form>

          {authStatus && (
            <div className="mt-5 rounded-xl bg-forest-100 p-4 text-xs text-forest-950 space-y-2">
              <p>{authStatus}</p>
              {devLink && (
                <a
                  href={devLink}
                  className="inline-block rounded-lg bg-forest-900 px-3 py-2 text-xs font-semibold text-white hover:bg-forest-800"
                >
                  Open Dev Magic Login Link
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-alabaster text-forest-950">
      <header className="bg-forest-950 text-alabaster px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-gold" />
          <div>
            <h1 className="font-serif text-2xl font-medium">Treesongs Admin Portal</h1>
            <p className="text-xs text-alabaster/70">Signed in as {adminEmail}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onExit}
            className="rounded-lg border border-white/20 px-3.5 py-2 text-xs font-medium hover:bg-white/10"
          >
            View Live Website
          </button>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-900/60 px-3.5 py-2 text-xs font-medium hover:bg-red-800"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-xl bg-white p-1 border border-forest-900/10">
            <button
              onClick={() => setTab("inventory")}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                tab === "inventory" ? "bg-forest-900 text-white" : "text-forest-900/70"
              }`}
            >
              57-Plot Inventory ({plots.length})
            </button>
            <button
              onClick={() => setTab("enquiries")}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                tab === "enquiries" ? "bg-forest-900 text-white" : "text-forest-900/70"
              }`}
            >
              Purchase Enquiries ({enquiries.length})
            </button>
          </div>

          <button
            onClick={() => {
              onPlotsChanged();
              adminFetchEnquiries(token).then((d) => setEnquiries(d.enquiries));
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-forest-900/15 px-3.5 py-2 text-xs font-medium hover:bg-forest-100"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Data
          </button>
        </div>

        {feedback && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900">
            {feedback}
          </div>
        )}

        {tab === "inventory" ? (
          <div className="overflow-x-auto rounded-2xl bg-white border border-forest-900/10 shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-forest-950/5 text-xs uppercase tracking-wider text-forest-900/70">
                <tr>
                  <th className="px-4 py-3">Plot</th>
                  <th className="px-4 py-3">Collection</th>
                  <th className="px-4 py-3">Size</th>
                  <th className="px-4 py-3">Price (KES M)</th>
                  <th className="px-4 py-3">Live Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-900/10">
                {plots.map((plot) => (
                  <tr key={plot.plot_number} className="hover:bg-alabaster/60">
                    <td className="px-4 py-3 font-semibold">Plot {plot.plot_number}</td>
                    <td className="px-4 py-3">{plot.collection}</td>
                    <td className="px-4 py-3 text-forest-900/70">
                      {plot.area_sqm.toLocaleString()} sqm
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        step="0.5"
                        defaultValue={plot.price_kes > 0 ? plot.price_kes / 1_000_000 : 0}
                        onBlur={(e) => handlePriceChange(plot.plot_number, e.target.value)}
                        className="w-24 rounded-md border border-forest-900/20 px-2 py-1 text-sm"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <select
                        disabled={savingPlot === plot.plot_number}
                        value={plot.status}
                        onChange={(e) => handleStatusChange(plot.plot_number, e.target.value)}
                        className="rounded-md border border-forest-900/20 bg-white px-2.5 py-1.5 text-xs font-medium"
                      >
                        {STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl bg-white border border-forest-900/10 shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-forest-950/5 text-xs uppercase tracking-wider text-forest-900/70">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Plot</th>
                  <th className="px-4 py-3">Prospective Buyer</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Message</th>
                  <th className="px-4 py-3">Lead Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest-900/10">
                {enquiries.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-forest-900/60">
                      No purchase enquiries yet. Submit one from the public master plan to see it appear here.
                    </td>
                  </tr>
                ) : (
                  enquiries.map((enq) => (
                    <tr key={enq.id}>
                      <td className="px-4 py-3 text-xs text-forest-900/60">
                        {new Date(enq.created_at).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        Plot {enq.plot.plot_number}
                        <div className="text-xs font-normal text-forest-900/60">
                          {formatKES(enq.plot.price_kes)}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-medium">{enq.full_name}</td>
                      <td className="px-4 py-3 text-xs">
                        <div>{enq.email}</div>
                        <div className="text-forest-900/70">
                          {enq.phone} ({enq.preferred_contact})
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs max-w-xs text-forest-900/80">
                        {enq.message || "-"}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={enq.lead_status}
                          onChange={(e) => handleLeadUpdate(enq.id, e.target.value)}
                          className="rounded-md border border-forest-900/20 px-2.5 py-1 text-xs font-medium"
                        >
                          {LEAD_STATUSES.map((ls) => (
                            <option key={ls} value={ls}>
                              {ls}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};
