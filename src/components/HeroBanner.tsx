import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { BannerSlide, CategoryItem, ProductCategory } from '../types';
import { FAMILY_TRAY_IMAGE } from '../data/catalog';
import { normalizeAssetUrl } from '../lib/storage';
import { CategoryFoodSvg } from './AnimatedIcons';

interface HeroBannerProps {
  banners: BannerSlide[];
  categories: CategoryItem[];
  selectedCategory: ProductCategory;
  searchQuery: string;
  onSelectCategory: (cat: ProductCategory) => void;
  onSearchChange: (q: string) => void;
  onOpenSearch: () => void;
  onBannerClick: (slide: BannerSlide) => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  banners,
  categories,
  selectedCategory,
  searchQuery,
  onSelectCategory,
  onSearchChange,
  onOpenSearch,
  onBannerClick,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [failedMap, setFailedMap] = useState<Record<string, number>>({});

  const safeLength = banners.length;
  const currentIndex = safeLength > 0 ? activeIndex % safeLength : 0;

  useEffect(() => {
    if (safeLength <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % safeLength);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [safeLength, paused]);

  const goPrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev - 1 + safeLength) % safeLength);
  };

  const goNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev + 1) % safeLength);
  };

  const currentSlide = banners[currentIndex];

  return (
    <section id="top" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-1 pb-4 space-y-6">
      {/* Clean Sliding Banner: NO text overlay — ONLY the CTA button at bottom-left */}
      {currentSlide && (
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="relative w-full max-w-5xl mx-auto aspect-[16/9] rounded-[24px] sm:rounded-[28px] overflow-hidden glass-banner group"
        >
          {banners.map((slide, idx) => {
            const isActive = idx === currentIndex;
            const primarySrc = normalizeAssetUrl(slide.image) || FAMILY_TRAY_IMAGE;
            const failLevel = failedMap[slide.id] || 0;
            const imgSrc =
              failLevel === 0 ? primarySrc : failLevel === 1 ? FAMILY_TRAY_IMAGE : '';
            return (
              <div
                key={slide.id}
                onClick={() => onBannerClick(slide)}
                role="button"
                tabIndex={isActive ? 0 : -1}
                aria-label={slide.ctaText || 'اطلب الآن'}
                onKeyDown={(e) => {
                  if (isActive && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onBannerClick(slide);
                  }
                }}
                aria-hidden={!isActive}
                className={`absolute inset-0 cursor-pointer transition-all duration-700 ease-out ${
                  isActive
                    ? 'opacity-100 scale-100 pointer-events-auto z-10'
                    : 'opacity-0 scale-[1.03] pointer-events-none z-0'
                }`}
              >
                {imgSrc && (
                  <img
                    key={`${slide.id}-${failLevel}-${imgSrc}`}
                    src={imgSrc}
                    alt={slide.title || 'عرض حاتي الشيخ'}
                    referrerPolicy="no-referrer"
                    onError={() => {
                      setFailedMap((prev) => {
                        const current = prev[slide.id] || 0;
                        const nextLevel =
                          current === 0 && primarySrc !== FAMILY_TRAY_IMAGE ? 1 : 2;
                        if (current >= nextLevel) return prev;
                        return { ...prev, [slide.id]: nextLevel };
                      });
                    }}
                    className="absolute inset-0 w-full h-full object-cover object-center"
                  />
                )}
                {/* Subtle bottom edge vignette only for crisp button contrast */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#160506]/70 via-[#160506]/20 to-transparent"
                />

                {/* ONLY the button, positioned explicitly at bottom-left of the banner */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onBannerClick(slide);
                  }}
                  className="btn-brand-glow absolute bottom-4 left-4 z-20 inline-flex items-center justify-center px-5 py-2 rounded-full text-xs sm:text-sm font-bold text-[#FAF3EC] whitespace-nowrap cursor-pointer transition-transform duration-200 hover:scale-[1.04] active:scale-[0.97]"
                >
                  {slide.ctaText || 'اطلب الآن'}
                </button>
              </div>
            );
          })}

          {/* Carousel Controls */}
          {safeLength > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="الشريحة السابقة"
                className="absolute top-1/2 -translate-y-1/2 right-3 z-20 w-9 h-9 rounded-full bg-black/45 border border-white/15 text-white hover:bg-black/75 inline-flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="الشريحة التالية"
                className="absolute top-1/2 -translate-y-1/2 left-3 z-20 w-9 h-9 rounded-full bg-black/45 border border-white/15 text-white hover:bg-black/75 inline-flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {/* Indicator Dots at bottom-right away from the bottom-left button */}
              <div className="absolute bottom-5 right-5 z-20 flex items-center gap-1.5">
                {banners.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`الانتقال إلى الشريحة ${idx + 1}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveIndex(idx);
                    }}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === currentIndex
                        ? 'w-6 bg-[#D9B372]'
                        : 'w-2 bg-[#FAF3EC]/45 hover:bg-[#FAF3EC]/80'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Clean Search Trigger Bar (opens dedicated full-page Search screen) */}
      <button
        type="button"
        onClick={onOpenSearch}
        aria-label="افتح صفحة البحث"
        className="w-full max-w-2xl mx-auto flex items-center gap-2.5 bg-[#2A0B0E]/85 border border-[#FAF3EC]/[0.13] rounded-full px-4 py-3 shadow-lg hover:border-[#D9B372]/65 transition-colors cursor-pointer text-right"
      >
        <Search className="w-5 h-5 text-[#C9B3AE] shrink-0" />
        <span
          className={`flex-1 text-sm truncate ${
            searchQuery.trim() ? 'text-[#FAF3EC]' : 'text-[#A98F89]'
          }`}
        >
          {searchQuery.trim() || 'ابحث عن وجبتك المفضلة...'}
        </span>
      </button>

      {/* Containerless Bare Animated Category Icons (editable & deletable from Admin) */}
      {categories.length > 0 && (
        <div
          role="tablist"
          aria-label="أقسام القائمة"
          className="max-w-6xl mx-auto flex items-start justify-start lg:justify-between gap-4 sm:gap-5 px-2 pt-1 pb-1 overflow-x-auto hide-scrollbar snap-x snap-mandatory"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onSelectCategory(active ? 'all' : cat.id)}
                className={`group snap-start flex flex-col items-center gap-1.5 min-w-[68px] bg-transparent border-0 p-1 cursor-pointer shrink-0 transition-transform duration-200 focus-visible:outline-none ${
                  active ? 'text-[#E8CE9A] -translate-y-0.5' : 'text-[#D6C2BC] hover:text-[#FAF3EC]'
                }`}
              >
                {cat.iconImage ? (
                  <img
                    src={cat.iconImage}
                    alt={cat.label}
                    referrerPolicy="no-referrer"
                    className={`w-11 h-11 sm:w-12 sm:h-12 object-cover rounded-full transition-transform duration-200 ${
                      active ? 'scale-110 ring-2 ring-[#D9B372]' : 'group-hover:scale-105'
                    }`}
                  />
                ) : (
                  <CategoryFoodSvg
                    category={cat.iconKey}
                    className={`w-11 h-11 sm:w-12 sm:h-12 transition-transform duration-200 ${
                      active ? 'scale-110 anim-float' : 'group-hover:scale-105 anim-icon-3d-idle'
                    }`}
                  />
                )}
                <span className="text-[11px] sm:text-xs font-semibold whitespace-nowrap">{cat.label}</span>
                <span
                  aria-hidden="true"
                  className={`h-0.5 w-6 rounded-full transition-opacity duration-200 ${
                    active ? 'bg-[#D9B372] opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
