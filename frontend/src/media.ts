import type React from "react";

export interface MediaAsset {
  local: string;
  fallback: string;
  alt: string;
}

export const ESTATE_MEDIA: Record<string, MediaAsset> = {
  hero: {
    local: "/images/hero.jpg",
    fallback: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1920&q=80",
    alt: "Lush green highland tea hills in Limuru",
  },
  lifestyleMain: {
    local: "/images/lifestyle-riding.jpg",
    fallback: "https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&w=1400&q=80",
    alt: "Morning trail rides along the tea estates",
  },
  lifestyleTopRight: {
    local: "/images/lifestyle-wellness.jpg",
    fallback: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1000&q=80",
    alt: "Outdoor morning wellness overlooking green hills",
  },
  lifestyleBottomRight: {
    local: "/images/lifestyle-nature.jpg",
    fallback: "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1000&q=80",
    alt: "Highland forest trails and natural stream",
  },
  waterBanner: {
    local: "/images/estate-ponds.jpg",
    fallback: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1800&q=80",
    alt: "Tranquil estate ponds at golden hour",
  },
  architectureShowcase: {
    local: "/images/architecture.jpg",
    fallback: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=80",
    alt: "Contemporary highland estate home surrounded by trees and pond",
  },
  closingBanner: {
    local: "/images/closing-villa.jpg",
    fallback: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1920&q=80",
    alt: "Evening architectural view of a Treesongs estate residence",
  },
};

export function applyFallback(
  e: React.SyntheticEvent<HTMLImageElement>,
  fallbackUrl: string
) {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied === "true") return;
  img.dataset.fallbackApplied = "true";
  img.src = fallbackUrl;
}
