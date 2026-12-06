import { Enquiry, InventoryStats, Plot, PlotFilters } from "./types";

const API_BASE = "/api";

export function formatKES(amount: number): string {
  if (!amount || amount <= 0) return "Enquire for pricing";
  const millions = amount / 1_000_000;
  return `KES ${Number.isInteger(millions) ? millions : millions.toFixed(1)}M`;
}

export async function fetchPlots(
  filters: PlotFilters
): Promise<{ plots: Plot[]; stats: InventoryStats }> {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => {
    if (v && v !== "Any") params.set(k, v);
  });

  const res = await fetch(`${API_BASE}/plots?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to load estate plots");
  return res.json();
}

export async function submitEnquiry(payload: {
  plot_number: number;
  full_name: string;
  email: string;
  phone: string;
  preferred_contact: string;
  message: string;
}): Promise<{ message: string; enquiry: Enquiry }> {
  const res = await fetch(`${API_BASE}/enquiries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Could not submit enquiry");
  return data;
}

export async function requestAdminMagicLink(email: string): Promise<{
  message: string;
  dev_magic_link?: string;
  dev_token?: string;
}> {
  const res = await fetch(`${API_BASE}/admin/request-link`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to request sign-in link");
  return data;
}

export async function verifyAdminToken(token: string): Promise<{
  authenticated: boolean;
  email: string;
  token: string;
}> {
  const res = await fetch(`${API_BASE}/admin/verify?token=${encodeURIComponent(token)}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Invalid admin token");
  return data;
}

export async function adminUpdatePlot(
  token: string,
  plotNumber: number,
  updates: { status?: string; price_kes?: number }
): Promise<{ plot: Plot; stats: InventoryStats }> {
  const res = await fetch(`${API_BASE}/admin/plots/${plotNumber}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(updates),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to update plot");
  return data;
}

export async function adminFetchEnquiries(token: string): Promise<{ enquiries: Enquiry[] }> {
  const res = await fetch(`${API_BASE}/admin/enquiries`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to load enquiries");
  return data;
}

export async function adminUpdateEnquiry(
  token: string,
  enquiryId: number,
  leadStatus: string
): Promise<Enquiry> {
  const res = await fetch(`${API_BASE}/admin/enquiries/${enquiryId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ lead_status: leadStatus }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to update lead status");
  return data;
}
