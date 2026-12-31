import React from 'react';
import { Check, Plus } from 'lucide-react';
import {
  CATEGORY_LABELS,
  CategoryItem,
  InlinePromoConfig,
  Product,
  ProductCategory,
} from '../types';
import { formatCurrency } from '../lib/storage';
import {
  AnimatedHeartIcon,
  SignatureDrinkIllustration,
} from './AnimatedIcons';

interface ProductGridProps {
  title: string;
  products: Product[];
  categories: CategoryItem[];
  inlinePromo: InlinePromoConfig;
  favorites: string[];
  cartQuantities: Record<string, number>;
  selectedCategory: ProductCategory;
  showInlineOffer?: boolean;
  onOpenOfferBanner?: () => void;
  onResetFilters: () => void;
  onToggleFavorite: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
  onOpenCart: () => void;
  onSelectProduct: (product: Product) => void;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  title,
  products,
  categories,
  inlinePromo,
  favorites,
  cartQuantities,
  selectedCategory,
  showInlineOffer = false,
  onOpenOfferBanner,
  onResetFilters,
  onToggleFavorite,
  onQuickAdd,
  onOpenCart,
  onSelectProduct,
}) => {
  const handleAddClick = (e: React.MouseEvent, product: Product, isSelected: boolean) => {
    e.stopPropagation();
    if (!product.inStock) return;
    if (isSelected) {
      onOpenCart();
      return;
    }
    onQuickAdd(product);
  };

  const renderCard = (product: Product) => {
    const isFav = favorites.includes(product.id);
    const qtyInCart = cartQuantities[product.id] || 0;
    const isSelected = qtyInCart > 0;

    return (
      <article
        key={product.id}
        onClick={() => onSelectProduct(product)}
        className="group relative rounded-[24px] overflow-hidden glass-panel p-3.5 flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:border-[#D9B372]/45"
      >
        {/* Food Image Frame */}
        <div className="relative aspect-[4/3] w-full rounded-[18px] overflow-hidden bg-[#210709] mb-3.5">
          {product.isDrinkIllustration || !product.image ? (
            <SignatureDrinkIllustration />
          ) : (
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          )}

          <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {product.isSpicy && (
                <span className="px-2.5 py-1 rounded-full bg-[#B82520] border border-[#FAF3EC]/20 text-[#FAF3EC] text-[11px] font-semibold shadow-sm">
                  حار
                </span>
              )}
              {product.discountPercent && (
                <span className="px-2.5 py-1 rounded-full bg-[#1C0608]/80 border border-[#D9B372]/35 text-[#E8CE9A] text-[11px] font-semibold tabular-nums">
                  -{product.discountPercent}%
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(product.id);
              }}
              aria-label={isFav ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
              className="w-9 h-9 rounded-full bg-[#1C0608]/60 backdrop-blur-md border border-[#FAF3EC]/20 inline-flex items-center justify-center text-[#FAF3EC] hover:bg-[#1C0608]/85 transition-colors cursor-pointer"
            >
              <AnimatedHeartIcon className="w-4 h-4" filled={isFav} />
            </button>
          </div>
        </div>

        {/* Title */}
        <h3 className="text-base sm:text-lg font-bold text-[#FAF3EC] group-hover:text-[#E8CE9A] transition-colors px-1 mb-1">
          {product.name}
        </h3>

        <p className="text-xs text-[#C9B3AE] px-1 mb-4 line-clamp-1">
          {product.ingredients}
        </p>

        <div className="mt-auto px-1 flex items-center justify-between gap-3">
          <span className="text-lg font-bold text-[#E8CE9A] tabular-nums">
            {formatCurrency(product.price)}
          </span>

          <button
            type="button"
            disabled={!product.inStock}
            onClick={(e) => handleAddClick(e, product, isSelected)}
            aria-label={
              isSelected
                ? `تم اختيار ${product.name}، اضغط لزيادة الكمية من السلة`
                : `أضف ${product.name} إلى السلة`
            }
            title={isSelected ? 'تم الاختيار — يمكنك زيادة الكمية من السلة' : 'إضافة إلى السلة'}
            className={`h-10 rounded-full inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
              !product.inStock
                ? 'px-3 bg-[#FAF3EC]/10 text-[#8F7671] cursor-not-allowed text-xs font-semibold'
                : isSelected
                ? 'px-3.5 bg-[#1B8A4E] border border-[#6CE0A0]/45 text-[#FAF3EC] text-xs font-bold shadow-[0_8px_20px_-8px_rgba(27,138,78,0.65)]'
                : 'w-10 btn-brand-glow text-[#FAF3EC]'
            }`}
          >
            {!product.inStock ? (
              'غير متوفر'
            ) : isSelected ? (
              <>
                <Check className="w-4 h-4 shrink-0" />
                <span>تم الاختيار</span>
              </>
            ) : (
              <Plus className="w-5 h-5" />
            )}
          </button>
        </div>

        {isSelected && (
          <p className="text-[10px] text-[#6CE0A0] px-1 mt-2 text-left">
            في السلة ({qtyInCart}) · يمكنك الزيادة من السلة
          </p>
        )}
      </article>
    );
  };

  // Show editable compact promo banner strictly AFTER the first 2 products
  const shouldSplitForPromo = showInlineOffer && inlinePromo.enabled && products.length > 2;
  const firstGroup = shouldSplitForPromo ? products.slice(0, 2) : products;
  const restGroup = shouldSplitForPromo ? products.slice(2) : [];

  const activeCategoryLabel =
    categories.find((c) => c.id === selectedCategory)?.label || CATEGORY_LABELS[selectedCategory];

  return (
    <section
      id="menu"
      aria-labelledby="popular-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 pb-12"
    >
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <h2 id="popular-heading" className="text-xl sm:text-2xl font-bold text-[#FAF3EC]">
            {title}
          </h2>
          {selectedCategory !== 'all' && activeCategoryLabel && (
            <span className="text-xs font-medium text-[#D9B372]">· {activeCategoryLabel}</span>
          )}
        </div>

        {selectedCategory !== 'all' && (
          <button
            type="button"
            onClick={onResetFilters}
            className="text-sm font-medium text-[#D6C2BC] hover:text-[#E8CE9A] transition-colors cursor-pointer"
          >
            عرض الكل
          </button>
        )}
      </div>

      {products.length === 0 ? (
        <div className="rounded-3xl glass-panel py-16 px-6 text-center">
          <p className="text-base text-[#D6C2BC] mb-4">لا توجد أصناف مطابقة لخيارات البحث الحالية.</p>
          <button
            type="button"
            onClick={onResetFilters}
            className="btn-brand-glow px-6 py-2.5 rounded-full text-sm font-semibold text-[#FAF3EC] cursor-pointer"
          >
            عرض جميع الأصناف
          </button>
        </div>
      ) : (
        <div className="space-y-5 sm:space-y-6">
          {/* First 2 products side-by-side cleanly before the promo banner */}
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 ${
              shouldSplitForPromo ? '' : 'lg:grid-cols-3'
            }`}
          >
            {firstGroup.map(renderCard)}
          </div>

          {/* Editable Full-Bleed Image Inline Promo Banner (NO text — CTA button only at bottom-left) */}
          {shouldSplitForPromo && (
            <div
              role="button"
              tabIndex={0}
              aria-label={inlinePromo.ctaText || 'اطلب العرض'}
              onClick={onOpenOfferBanner}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenOfferBanner?.();
                }
              }}
              className="group relative w-full h-[145px] sm:h-[185px] lg:h-[215px] overflow-hidden rounded-[22px] glass-banner cursor-pointer border-[#D9B372]/35 hover:border-[#D9B372]/65 transition-all"
            >
              <img
                src={inlinePromo.image}
                alt={inlinePromo.title || 'عرض خاص'}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#160506]/70 via-[#160506]/20 to-transparent"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenOfferBanner?.();
                }}
                className="btn-brand-glow absolute bottom-3.5 left-3.5 z-10 inline-flex items-center justify-center px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-bold text-[#FAF3EC] whitespace-nowrap cursor-pointer transition-transform duration-200 hover:scale-[1.04] active:scale-[0.97]"
              >
                {inlinePromo.ctaText || 'اطلب العرض'}
              </button>
            </div>
          )}

          {restGroup.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {restGroup.map(renderCard)}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
