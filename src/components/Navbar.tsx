import React from 'react';
import { ActiveRoute, StoreSettings } from '../types';
import {
  AnimatedBagIcon,
  AnimatedFlameIcon,
  NavFavoriteIcon,
  NavHomeIcon,
  NavOffersIcon,
} from './AnimatedIcons';

interface NavbarProps {
  activeRoute: ActiveRoute;
  storeSettings: StoreSettings;
  cartCount: number;
  cartBumpKey: number;
  onNavigate: (route: ActiveRoute, sectionId?: string) => void;
  onOpenCart: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeRoute,
  storeSettings,
  cartCount,
  cartBumpKey,
  onNavigate,
  onOpenCart,
}) => {
  const nameParts = storeSettings.storeName.trim().split(/\s+/);
  const firstWord = nameParts[0] || 'حياتي';
  const restWords = nameParts.slice(1).join(' ');

  return (
    <>
      {/* Transparent Top Bar: Store Logo (Right) — Royal Animated Wordmark (Center) — Minimal Line Cart SVG (Left) */}
      <header className="relative z-40 w-full bg-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 grid grid-cols-[auto_1fr_auto] gap-3 items-center">
          {/* Right (RTL start): Store Logo Icon (editable from Admin) */}
          <div className="flex items-center justify-start">
            <button
              type="button"
              onClick={() => onNavigate('store', 'top')}
              aria-label={storeSettings.storeName}
              className="w-11 h-11 rounded-full overflow-hidden border border-[#D9B372]/60 bg-[#7A1818] flex items-center justify-center shrink-0 cursor-pointer transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B372]"
            >
              {storeSettings.logoImage ? (
                <img
                  src={storeSettings.logoImage}
                  alt={storeSettings.storeName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <AnimatedFlameIcon className="w-6 h-6" />
              )}
            </button>
          </div>

          {/* Center: Royal Calligraphy Brand Name with open/close breathing animation (never clipped) */}
          <div className="flex items-center justify-center min-w-0 overflow-visible">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('store', 'top');
              }}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap overflow-visible px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B372] rounded-md"
            >
              <span
                aria-hidden="true"
                className="w-4 sm:w-6 h-px bg-gradient-to-l from-[#D9B372] to-transparent anim-brand-wing shrink-0"
              />
              <span className="font-brand text-[25px] sm:text-[32px] font-bold text-[#FAF3EC] leading-[1.45] px-1.5 py-0.5 overflow-visible anim-brand-open-close">
                {firstWord}{' '}
                {restWords && <span className="text-[#E8CE9A]">{restWords}</span>}
              </span>
              <span
                aria-hidden="true"
                className="w-4 sm:w-6 h-px bg-gradient-to-r from-[#D9B372] to-transparent anim-brand-wing shrink-0"
              />
            </a>
          </div>

          {/* Left (RTL end): Minimal Line Animated SVG Cart Icon (NO box, NO 3D bulk) */}
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`سلة الطلبات (${cartCount})`}
              className="relative p-1.5 bg-transparent border-0 shadow-none text-[#FAF3EC] hover:text-[#E8CE9A] cursor-pointer transition-all duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9B372] rounded-full"
            >
              <AnimatedBagIcon className="w-7 h-7" bumpKey={cartBumpKey} />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D9B372] text-[#240608] text-[10px] font-bold tabular-nums inline-flex items-center justify-center leading-none shadow-sm">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Floating Bottom Navigation Bar with Clean Flat Minimal Animated SVGs */}
      <nav
        aria-label="شريط التنقل السفلي"
        className="md:hidden fixed bottom-3 inset-x-4 z-40 h-[62px] rounded-full glass-panel shadow-2xl px-4 flex items-center justify-around"
      >
        <button
          type="button"
          onClick={() => onNavigate('store', 'top')}
          className={`flex flex-col items-center gap-1 px-4 py-1.5 transition-colors cursor-pointer ${
            activeRoute === 'store' ? 'text-[#E8CE9A]' : 'text-[#C9B3AE]'
          }`}
        >
          <NavHomeIcon active={activeRoute === 'store'} className="w-[22px] h-[22px]" />
          <span className="text-[11px] font-medium">الرئيسية</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('offers')}
          className={`flex flex-col items-center gap-1 px-4 py-1.5 transition-colors cursor-pointer ${
            activeRoute === 'offers' ? 'text-[#E8CE9A]' : 'text-[#C9B3AE]'
          }`}
        >
          <NavOffersIcon active={activeRoute === 'offers'} className="w-[22px] h-[22px]" />
          <span className="text-[11px] font-medium">العروض</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('favorites')}
          className={`flex flex-col items-center gap-1 px-3 py-1.5 transition-colors cursor-pointer ${
            activeRoute === 'favorites' ? 'text-[#FF8A80]' : 'text-[#C9B3AE]'
          }`}
        >
          <NavFavoriteIcon active={activeRoute === 'favorites'} className="w-[22px] h-[22px]" />
          <span className="text-[11px] font-medium">المفضلة</span>
        </button>
      </nav>
    </>
  );
};
