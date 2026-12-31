import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronRight, Clock, Plus, Search, X } from 'lucide-react';
import { CategoryItem, Product, ProductCategory } from '../types';
import { formatCurrency } from '../lib/storage';
import { SignatureDrinkIllustration } from './AnimatedIcons';

const RECENT_SEARCHES_KEY = 'hayati_alsheikh_recent_searches_v1';

interface SearchPageProps {
  isOpen: boolean;
  products: Product[];
  categories: CategoryItem[];
  cartQuantities: Record<string, number>;
  initialQuery: string;
  onClose: () => void;
  onQueryChange: (q: string) => void;
  onQuickAdd: (product: Product) => void;
  onOpenCart: () => void;
  onSelectProduct: (product: Product) => void;
}

function loadRecentSearches(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 6) : [];
  } catch {
    return [];
  }
}

function saveRecentSearches(items: string[]) {
  try {
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(items.slice(0, 6)));
  } catch {
    // ignore
  }
}

export const SearchPage: React.FC<SearchPageProps> = ({
  isOpen,
  products,
  categories,
  cartQuantities,
  initialQuery,
  onClose,
  onQueryChange,
  onQuickAdd,
  onOpenCart,
  onSelectProduct,
}) => {
  const [draft, setDraft] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [recent, setRecent] = useState<string[]>(() => loadRecentSearches());
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setDraft(initialQuery);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 80);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, initialQuery, onClose]);

  const trimmed = draft.trim().toLowerCase();

  const results = useMemo(() => {
    return products.filter((product) => {
      if (activeCategory !== 'all' && product.category !== activeCategory) return false;
      if (!trimmed) return true;
      return (
        product.name.toLowerCase().includes(trimmed) ||
        product.ingredients.toLowerCase().includes(trimmed) ||
        product.categoryLabel.toLowerCase().includes(trimmed)
      );
    });
  }, [products, activeCategory, trimmed]);

  if (!isOpen) return null;

  const commitSearch = (term: string) => {
    const clean = term.trim();
    setDraft(term);
    onQueryChange(term);
    if (clean.length >= 2) {
      const next = [clean, ...recent.filter((r) => r !== clean)].slice(0, 6);
      setRecent(next);
      saveRecentSearches(next);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    commitSearch(draft);
    inputRef.current?.blur();
  };

  const handleClear = () => {
    setDraft('');
    onQueryChange('');
    inputRef.current?.focus();
  };

  const handleClearRecent = () => {
    setRecent([]);
    saveRecentSearches([]);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="البحث"
      className="fixed inset-0 z-50 bg-[#160506] overflow-y-auto overflow-x-hidden anim-search-page"
    >
      {/* Subtle royal ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_top,rgba(122,24,24,0.42),transparent_70%)]"
      />

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 pb-20">
        {/* Sticky Full-Page Search Header matching reference layout (RTL): Back (Right) - Title "البحث" (Center) */}
        <header className="sticky top-0 z-20 bg-[#160506]/95 backdrop-blur-md pt-4 pb-3">
          <div className="grid grid-cols-[40px_1fr_40px] items-center mb-4">
            <button
              type="button"
              onClick={onClose}
              aria-label="رجوع"
              className="w-10 h-10 rounded-full inline-flex items-center justify-center text-[#FAF3EC] hover:bg-[#FAF3EC]/10 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
            <h1 className="text-center text-xl font-bold text-[#FAF3EC] tracking-tight">البحث</h1>
            <div className="w-10 h-10" aria-hidden="true" />
          </div>

          {/* Search Input (Right) + Pill Submit Button "البحث" (Left) */}
          <form onSubmit={handleSubmit} className="w-full flex items-center gap-2 min-w-0">
            <div className="flex-1 min-w-0 h-11 flex items-center gap-2 bg-[#2A0B0E] border border-[#FAF3EC]/[0.14] rounded-full px-3.5 focus-within:border-[#D9B372]/75 transition-colors">
              <Search className="w-4 h-4 text-[#C9B3AE] shrink-0" />
              <input
                ref={inputRef}
                type="search"
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value);
                  onQueryChange(e.target.value);
                }}
                placeholder="البحث"
                aria-label="البحث"
                className="w-full min-w-0 bg-transparent text-sm text-[#FAF3EC] placeholder:text-[#A98F89] focus:outline-none appearance-none"
              />
              {draft && (
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="مسح البحث"
                  className="w-6 h-6 rounded-full inline-flex items-center justify-center text-[#C9B3AE] hover:text-[#FAF3EC] hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="submit"
              className="btn-brand-glow shrink-0 h-11 px-4 sm:px-6 rounded-full text-sm font-bold text-[#FAF3EC] whitespace-nowrap cursor-pointer transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97]"
            >
              البحث
            </button>
          </form>

          {/* Category Quick Filter Strip */}
          {categories.length > 0 && (
            <div className="flex items-center gap-2 mt-3.5 overflow-x-auto hide-scrollbar pb-1">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer shrink-0 ${
                  activeCategory === 'all'
                    ? 'bg-[#D9B372]/20 border-[#D9B372]/70 text-[#E8CE9A]'
                    : 'bg-[#2A0B0E]/70 border-[#FAF3EC]/10 text-[#C9B3AE] hover:text-[#FAF3EC]'
                }`}
              >
                الكل
              </button>
              {categories.map((cat) => {
                const active = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(active ? 'all' : cat.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer shrink-0 ${
                      active
                        ? 'bg-[#D9B372]/20 border-[#D9B372]/70 text-[#E8CE9A]'
                        : 'bg-[#2A0B0E]/70 border-[#FAF3EC]/10 text-[#C9B3AE] hover:text-[#FAF3EC]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          )}
        </header>

        {/* Recent Searches */}
        {!trimmed && recent.length > 0 && (
          <section className="mt-4 mb-6">
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-xs font-semibold text-[#C9B3AE]">عمليات البحث الأخيرة</h2>
              <button
                type="button"
                onClick={handleClearRecent}
                className="text-xs text-[#D9B372] hover:text-[#E8CE9A] cursor-pointer"
              >
                مسح الكل
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {recent.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => commitSearch(term)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2A0B0E]/85 border border-[#FAF3EC]/10 text-xs text-[#FAF3EC] hover:border-[#D9B372]/60 transition-colors cursor-pointer"
                >
                  <Clock className="w-3.5 h-3.5 text-[#D9B372]" />
                  <span>{term}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Results Count */}
        <div className="flex items-center justify-between mt-3 mb-4">
          <h2 className="text-sm font-bold text-[#FAF3EC]">
            {trimmed ? `نتائج البحث (${results.length})` : 'تصفّح الأصناف'}
          </h2>
          {(trimmed || activeCategory !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setDraft('');
                onQueryChange('');
                setActiveCategory('all');
              }}
              className="text-xs text-[#D9B372] hover:text-[#E8CE9A] cursor-pointer"
            >
              إعادة ضبط
            </button>
          )}
        </div>

        {/* Results Grid */}
        {results.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#2A0B0E] border border-[#FAF3EC]/10 inline-flex items-center justify-center text-[#D9B372]">
              <Search className="w-7 h-7" />
            </div>
            <p className="text-base font-bold text-[#FAF3EC]">لا توجد أصناف مطابقة لبحثك</p>
            <p className="text-xs text-[#A98F89]">جرّب البحث باسم آخر أو اختر قسماً من الأعلى.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {results.map((product) => {
              const qty = cartQuantities[product.id] || 0;
              const isSelected = qty > 0;
              return (
                <article
                  key={product.id}
                  onClick={() => onSelectProduct(product)}
                  className="glass-panel rounded-3xl p-3 flex flex-col gap-2.5 cursor-pointer group hover:border-[#D9B372]/40 transition-colors"
                >
                  <div className="relative h-40 rounded-2xl overflow-hidden bg-[#1D0708]">
                    {product.isDrinkIllustration ? (
                      <SignatureDrinkIllustration />
                    ) : product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-sm text-[#A98F89]">
                        {product.name}
                      </div>
                    )}
                    {product.isSpicy && (
                      <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#9E1F22]/90 text-[#FAF3EC]">
                        حار
                      </span>
                    )}
                  </div>

                  <div className="px-1 flex-1 flex flex-col">
                    <h3 className="text-sm font-bold text-[#FAF3EC] line-clamp-1">
                      {product.name}
                    </h3>
                    <p className="text-[11px] text-[#A98F89] line-clamp-1 mt-0.5">
                      {product.ingredients}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 px-1 pt-1">
                    <span className="text-sm font-bold text-[#E8CE9A] tabular-nums">
                      {formatCurrency(product.price)}
                    </span>
                    {isSelected ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenCart();
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#1B8A4E] text-white text-xs font-bold cursor-pointer hover:bg-[#167441] transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>تم الاختيار</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onQuickAdd(product);
                        }}
                        className="btn-brand-glow inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold text-[#FAF3EC] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>إضافة</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
