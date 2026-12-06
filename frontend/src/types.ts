export type PlotStatus = "Available" | "Booked" | "Reserved" | "Sold" | "To be developed";

export interface Plot {
  id: number;
  plot_number: number;
  status: PlotStatus;
  collection: string;
  size_category: string;
  area_sqm: number;
  price_kes: number;
  features: string;
  description: string;
  map_x: number;
  map_y: number;
  map_w: number;
  map_h: number;
  updated_at: string;
}

export interface InventoryStats {
  total: number;
  available: number;
  booked: number;
  reserved: number;
  sold: number;
  to_be_developed: number;
  half_acre_count: number;
  full_acre_count: number;
  min_available_price: number;
}

export interface PlotFilters {
  status: string;
  collection: string;
  size: string;
  feature: string;
  min_price: string;
  max_price: string;
}

export interface Enquiry {
  id: number;
  plot_id: number;
  plot: Plot;
  full_name: string;
  email: string;
  phone: string;
  preferred_contact: string;
  message: string;
  lead_status: string;
  created_at: string;
}
