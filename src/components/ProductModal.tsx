import React, { useEffect, useState } from 'react';
import { Check, ExternalLink, X } from 'lucide-react';
import { AddonOption, Product, QuantityOption, SizeOption } from '../types';
import { formatCurrency } from '../lib/storage';
import {
  AnimatedHeartIcon,
  GoogleGIcon,
  SignatureDrinkIllustration,
} from './AnimatedIcons';

interface ProductModalProps {
  product: Product | null;
  quantityOptions: QuantityOption[];
  inCartCount: number;
  googleReviewUrl: string;
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  onClose: () => void;
  onOpenCart: () => void;
  onAddCustomized: (payload: {
    product: Product;
    size: SizeOption;
    sizeLabel: string;
    addons: AddonOption[];
    quantity: number;
    unitPrice: number;
  }) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  quantityOptions,
  inCartCount,
  googleReviewUrl,
  isFavorite,
  onToggleFavorite,
  onClose,
  onOpenCart,
  onAddCustomized,
}) => {
  const defaultOptId = quantityOptions[0]?.id || 'default';
  const [selectedSize, setSelectedSize] = useState<SizeOption>(defaultOptId);
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [justChosen, setJustChosen] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedSize(quantityOptions[0]?.id || 'default');
      setSelectedAddonIds([]);
      setJustChosen(false);
    }
  }, [product, quantityOptions]);

  if (!product) return null;

  const showQtyButtons = product.showQuantityOptions !== false && quantityOptions.length > 0;

  const activeOpt = showQtyButtons
    ? quantityOptions.find((opt) => opt.id === selectedSize) ||
      quantityOptions[0] || { id: 'default', label: product.unit || 'عادي', extra: 0 }
    : { id: 'single', label: product.unit || 'طلب', extra: 0 };

  const isSelected = inCartCount > 0 || justChosen;
  const selectedAddons = product.availableAddons.filter((a) => selectedAddonIds.includes(a.id));
  const addonsTotal = selectedAddons.reduce((sum, a) => sum + a.price, 0);
  const unitPrice = Math.max(10, product.price + (showQtyButtons ? activeOpt.extra : 0) + addonsTotal);

  const toggleAddon = (id: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAction = () => {
    if (!product.inStock) return;
    if (isSelected) {
      onClose();
      onOpenCart();
      return;
    }
    onAddCustomized({
      product,
      size: activeOpt.id,
      sizeLabel: activeOpt.label,
      addons: selectedAddons,
      quantity: 1,
      unitPrice,
    });
    setJustChosen(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="customizer-title"
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/65 backdrop-blur-sm sm:p-4"
      onClick={onClose}
    >
      {/* Compact, sleek bottom sheet */}
      <div
        className="relative w-full max-w-md max-h-[76vh] flex flex-col rounded-t-[26px] sm:rounded-[26px] overflow-hidden bg-[#1D0709] border border-[#D9B372]/28 shadow-2xl anim-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle */}
        <div
          aria-hidden="true"
          className="absolute top-2 left-1/2 -translate-x-1/2 z-30 w-10 h-1 rounded-full bg-[#FAF3EC]/50"
        />

        {/* Compact Top Hero Image */}
        <div className="relative h-36 sm:h-40 shrink-0 overflow-hidden bg-[#26090C]">
          {product.isDrinkIllustration || !product.image ? (
            <SignatureDrinkIllustration />
          ) : (
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#1D0709] via-transparent to-black/25"
          />

          <div className="absolute top-3 inset-x-3 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="w-8 h-8 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-[#FAF3EC] inline-flex items-center justify-center hover:bg-black/70 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(product.id)}
              aria-label={isFavorite ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
              className="w-8 h-8 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-[#FAF3EC] inline-flex items-center justify-center hover:bg-black/70 transition-colors cursor-pointer"
            >
              <AnimatedHeartIcon className="w-4 h-4" filled={isFavorite} />
            </button>
          </div>
        </div>

        {/* Sleek Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 pt-2 pb-3 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 mb-0.5">
                <h2 id="customizer-title" className="text-lg font-bold text-[#FAF3EC] truncate">
                  {product.name}
                </h2>
                {product.isSpicy && (
                  <span className="px-2 py-0.5 rounded-full bg-[#B82520] text-[#FAF3EC] text-[10px] font-semibold shrink-0">
                    حار
                  </span>
                )}
              </div>
              <p className="text-xs text-[#C9B3AE] line-clamp-2 leading-relaxed">
                {product.ingredients}
              </p>
            </div>

            <span className="text-lg font-bold text-[#E8CE9A] tabular-nums shrink-0">
              {formatCurrency(unitPrice)}
            </span>
          </div>

          {/* Quantity / Weight Selector (shown only on products enabled from Admin) */}
          {showQtyButtons && (
            <div className="space-y-2 pt-2 border-t border-[#FAF3EC]/[0.08]">
              <span className="text-xs font-semibold text-[#DFCCC5] block">الكمية</span>
              <div className="flex flex-wrap items-center gap-1.5">
                {quantityOptions.map((opt) => {
                  const active = activeOpt.id === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedSize(opt.id)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#D9B372]/22 border-[#D9B372] text-[#FAF3EC]'
                          : 'bg-[#FAF3EC]/[0.05] border-[#FAF3EC]/[0.14] text-[#DFCCC5]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Compact Add-ons */}
          {product.availableAddons.length > 0 && (
            <div className="space-y-2 pt-1">
              {product.availableAddons.map((addon) => {
                const enabled = selectedAddonIds.includes(addon.id);
                return (
                  <div
                    key={addon.id}
                    onClick={() => toggleAddon(addon.id)}
                    className="flex items-center justify-between gap-3 cursor-pointer select-none"
                  >
                    <div className="text-xs">
                      <span className="text-[#F2E5DF]">{addon.label}</span>
                      <span className="text-[#E8CE9A] mr-1.5 tabular-nums">
                        +{addon.price} ج.م
                      </span>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      aria-label={addon.label}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleAddon(addon.id);
                      }}
                      className={`relative w-10 h-5.5 rounded-full transition-colors duration-200 p-0.5 cursor-pointer shrink-0 ${
                        enabled ? 'bg-[#D9B372]' : 'bg-[#FAF3EC]/[0.18]'
                      }`}
                    >
                      <span
                        className={`block w-4.5 h-4.5 rounded-full shadow transition-transform duration-200 ${
                          enabled ? 'bg-[#240608] -translate-x-4.5' : 'bg-[#FAF3EC] translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Compact external Google Review link */}
          <a
            href={googleReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#FAF3EC]/[0.05] border border-[#FAF3EC]/[0.09] hover:border-[#D9B372]/45 text-[11px] text-[#DFCCC5] transition-colors"
          >
            <span className="inline-flex items-center gap-1.5">
              <GoogleGIcon className="w-3.5 h-3.5 shrink-0" />
              <span>قيّم خدمتنا</span>
            </span>
            <ExternalLink className="w-3 h-3 text-[#C9B3AE]" />
          </a>
        </div>

        {/* Sleek Sticky Bottom Action */}
        <div className="px-4 py-3 bg-[#1D0709]/95 border-t border-[#FAF3EC]/[0.08] shrink-0 space-y-1.5">
          <button
            type="button"
            disabled={!product.inStock}
            onClick={handleAction}
            className={`w-full py-2.5 px-4 rounded-full text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98] disabled:opacity-50 min-h-[42px] ${
              isSelected
                ? 'bg-[#1B8A4E] border border-[#6CE0A0]/45 text-[#FAF3EC]'
                : 'btn-brand-glow text-[#FAF3EC] justify-between'
            }`}
          >
            {!product.inStock ? (
              <span>غير متوفر حالياً</span>
            ) : isSelected ? (
              <>
                <Check className="w-4 h-4 shrink-0" />
                <span>تم الاختيار · افتح السلة لزيادة الكمية</span>
              </>
            ) : (
              <>
                <span>إضافة إلى السلة</span>
                <span className="tabular-nums border-r border-[#D9B372]/40 pr-2.5 text-[#E8CE9A]">
                  {formatCurrency(unitPrice)}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
