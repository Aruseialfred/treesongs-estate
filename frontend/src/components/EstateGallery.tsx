import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import { GALLERY_MEDIA, GalleryItem } from "../media";

export const EstateGallery: React.FC = () => {
  const [hiddenSrcs, setHiddenSrcs] = useState<Set<string>>(new Set());
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const visibleItems: GalleryItem[] = GALLERY_MEDIA.filter(
    (item) => !hiddenSrcs.has(item.src)
  );

  useEffect(() => {
    if (activeIndex === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((idx) =>
          idx === null ? null : (idx + 1) % visibleItems.length
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((idx) =>
          idx === null ? null : (idx - 1 + visibleItems.length) % visibleItems.length
        );
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, visibleItems.length]);

  if (visibleItems.length === 0) return null;

  return (
    <section id="gallery" className="bg-[#F7F6F1] py-20 border-t border-stone-200">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#8E6F24] font-semibold">
              Architectural Concepts & Estate Views
            </p>
            <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-normal text-[#123123]">
              Inside Treesongs
            </h2>
          </div>
          <p className="text-xs text-stone-500">
            Click any image to view full screen ({visibleItems.length} photos)
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleItems.map((item, idx) => (
            <button
              key={item.src}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="group relative overflow-hidden rounded-2xl border border-stone-200 bg-white text-left shadow-sm focus:outline-none focus:ring-2 focus:ring-[#123123]"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-stone-200">
                <img
                  src={item.src}
                  alt={item.caption}
                  loading="lazy"
                  onError={() =>
                    setHiddenSrcs((prev) => new Set(prev).add(item.src))
                  }
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-[#123123]/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition duration-300 flex items-end justify-between p-4">
                <div className="text-white">
                  <p className="font-serif text-lg leading-tight">{item.title}</p>
                  <p className="text-[11px] text-white/80 mt-0.5">{item.caption}</p>
                </div>
                <span className="rounded-full bg-white/20 p-2 text-white backdrop-blur-sm shrink-0">
                  <ZoomIn className="w-4 h-4" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Full-Screen Lightbox */}
      {activeIndex !== null && visibleItems[activeIndex] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveIndex(null)}
        >
          <button
            type="button"
            aria-label="Close gallery"
            onClick={() => setActiveIndex(null)}
            className="absolute top-5 right-5 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20 transition"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            aria-label="Previous photo"
            onClick={(e) => {
              e.stopPropagation();
              setActiveIndex(
                (activeIndex - 1 + visibleItems.length) % visibleItems.length
              );
            }}
            className="absolute left-4 sm:left-6 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 transition"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <div
            className="max-w-5xl max-h-[86vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={visibleItems[activeIndex].src}
              alt={visibleItems[activeIndex].caption}
              className="max-h-[76vh] max-w-full rounded-2xl object-contain shadow-2xl"
            />
            <div className="mt-4 text-center text-white">
              <p className="font-serif text-xl">{visibleItems[activeIndex].title}</p>
              <p className="text-xs text-white/75 mt-1">
                {visibleItems[activeIndex].caption} · {activeIndex + 1} / {visibleItems.length}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Next photo"
            onClick={(e) => {
              e.stopPropagation();
              setActiveIndex((activeIndex + 1) % visibleItems.length);
            }}
            className="absolute right-4 sm:right-6 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 transition"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}
    </section>
  );
};
