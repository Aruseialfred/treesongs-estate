import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { ESTATE_MEDIA, applyFallback } from "../media";
import { InventoryStats } from "../types";
import { formatKES } from "../api";

interface HeroSlideshowProps {
  stats: InventoryStats | null;
}

const HERO_SLIDES = [
  ESTATE_MEDIA.hero,
  ESTATE_MEDIA.architectureShowcase,
  ESTATE_MEDIA.closingBanner,
  ESTATE_MEDIA.waterBanner,
];

export const HeroSlideshow: React.FC<HeroSlideshowProps> = ({ stats }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [paused]);

  function prevSlide() {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }

  function nextSlide() {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  }

  return (
    <section className="relative h-screen min-h-[620px] max-h-[920px] w-full overflow-hidden bg-[#123123] text-white">
      {/* Full-Opacity Crossfading Slides with Slow Cinematic Motion */}
      {HERO_SLIDES.map((slide, idx) => {
        const isActive = idx === activeIndex;
        return (
          <div
            key={slide.local}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              isActive ? "opacity-100 z-0" : "opacity-0 z-0 pointer-events-none"
            }`}
          >
            <img
              src={slide.local}
              onError={(e) => applyFallback(e, slide.fallback)}
              alt={slide.alt}
              className={`h-full w-full object-cover transition-transform duration-[6500ms] ease-linear ${
                isActive ? "scale-105" : "scale-100"
              }`}
            />
          </div>
        );
      })}

      {/* Light Top & Bottom Vignettes (Keeps Photo Bright and Text Readable) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/40 to-transparent z-10" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-black/70 via-black/25 to-transparent z-10" />

      {/* Top-Right Pause / Play Toggle */}
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Play hero slideshow" : "Pause hero slideshow"}
        title={paused ? "Play slideshow" : "Pause slideshow"}
        className="absolute top-24 right-5 sm:right-8 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/35 text-white backdrop-blur-sm hover:bg-black/55 transition"
      >
        {paused ? <Play className="w-4 h-4 ml-0.5" /> : <Pause className="w-4 h-4" />}
      </button>

      {/* Bottom Split Hero Content */}
      <div className="relative z-20 mx-auto flex h-full max-w-7xl flex-col justify-end px-5 sm:px-8 pb-12 sm:pb-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <h1 className="max-w-2xl font-serif text-5xl sm:text-6xl lg:text-[68px] font-normal leading-[1.06] text-white drop-shadow-sm">
            Live among the trees. Wake up to the tea hills.
          </h1>

          <div className="max-w-sm space-y-5">
            <p className="text-sm sm:text-base leading-relaxed text-white/95 drop-shadow-sm">
              A 45-acre gated estate in Limuru, with half-acre and full-acre plots for private
              family homes.
            </p>

            <div>
              <a
                href="#plots"
                className="inline-flex items-center justify-center rounded bg-[#D9B146] px-6 py-3 text-sm font-semibold text-[#123123] shadow hover:bg-[#E5C15C] transition"
              >
                Explore the plots
              </a>
            </div>

            <p className="text-xs sm:text-sm font-medium text-white/90">
              {stats ? stats.available : 41} plots available, from{" "}
              {stats ? formatKES(stats.min_available_price) : "KES 17.5M"}
            </p>

            {/* Slideshow Arrows & Indicator Dots */}
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-black/30 text-white backdrop-blur-sm hover:bg-black/55 transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2">
                {HERO_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.local}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`View slide ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === activeIndex
                        ? "w-7 bg-white"
                        : "w-1.5 bg-white/50 hover:bg-white/80"
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-black/30 text-white backdrop-blur-sm hover:bg-black/55 transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
