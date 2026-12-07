import type React from "react";

export interface MediaAsset {
  local: string;
  fallback: string;
  alt: string;
}

export interface GalleryItem {
  src: string;
  title: string;
  caption: string;
}

export const ESTATE_MEDIA = {
  masterPlan: {
    local: "/images/master-plan.jpg",
    fallback: "",
    alt: "Official Treesongs Estate Limuru Master Plan",
  },
  hero: {
    local: "/images/hero.jpg",
    fallback: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1920&q=80",
    alt: "Treesongs Estate in Limuru highlands",
  },
  lifestyleMain: {
    local: "/images/lifestyle-riding.jpg",
    fallback: "https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&w=1400&q=80",
    alt: "Horseback riding through Limuru tea hills",
  },
  lifestyleTopRight: {
    local: "/images/lifestyle-wellness.jpg",
    fallback: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1000&q=80",
    alt: "Morning outdoor yoga overlooking the tea estates",
  },
  lifestyleBottomRight: {
    local: "/images/lifestyle-nature.jpg",
    fallback: "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1000&q=80",
    alt: "Highland forest waterfall and trails",
  },
  waterBanner: {
    local: "/images/estate-ponds.jpg",
    fallback: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1800&q=80",
    alt: "Golden hour at the Treesongs estate ponds",
  },
  architectureShowcase: {
    local: "/images/architecture.jpg",
    fallback: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=80",
    alt: "Treesongs estate home overlooking landscaped garden pond",
  },
  closingBanner: {
    local: "/images/closing-villa.jpg",
    fallback: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1920&q=80",
    alt: "Evening architectural render of a Treesongs home",
  },
};

export const GALLERY_MEDIA: GalleryItem[] = [
  { src: "/images/gallery-1.jpg", title: "Residence Perspective I", caption: "Contemporary highland architecture set in native landscaping" },
  { src: "/images/gallery-2.jpg", title: "Residence Perspective II", caption: "Generous indoor-outdoor living overlooking private gardens" },
  { src: "/images/gallery-3.jpg", title: "Residence Perspective III", caption: "Natural stone, timber accents, and pitched country rooflines" },
  { src: "/images/gallery-4.jpg", title: "Estate Grounds I", caption: "Quiet green corridors and sunlit family spaces" },
  { src: "/images/gallery-5.jpg", title: "Estate Grounds II", caption: "Elevated highland views surrounded by mature trees" },
  { src: "/images/gallery-6.jpg", title: "Architectural Detail I", caption: "Thoughtfully proportioned half-acre and full-acre homesteads" },
  { src: "/images/gallery-7.jpg", title: "Architectural Detail II", caption: "Private terraces crafted for Limuru's crisp evenings" },
  { src: "/images/gallery-8.jpg", title: "Estate Living I", caption: "Calm, buffered surroundings beside the neighbouring tea hills" },
  { src: "/images/gallery-9.jpg", title: "Estate Living II", caption: "Seamless transition between home, garden, and forest edge" },
];

export function applyFallback(
  e: React.SyntheticEvent<HTMLImageElement>,
  fallbackUrl: string
) {
  const img = e.currentTarget;
  if (!fallbackUrl || img.dataset.fallbackApplied === "true") return;
  img.dataset.fallbackApplied = "true";
  img.src = fallbackUrl;
}
