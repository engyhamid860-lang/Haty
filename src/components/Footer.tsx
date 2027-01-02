import React from 'react';
import { ExternalLink, Star } from 'lucide-react';
import { ActiveRoute, StoreSettings } from '../types';
import { AnimatedFlameIcon, GoogleGIcon } from './AnimatedIcons';

interface FooterProps {
  storeSettings: StoreSettings;
  hasFloatingCart?: boolean;
  onNavigate: (route: ActiveRoute, sectionId?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  storeSettings,
  hasFloatingCart = false,
  onNavigate,
}) => {
  const parts = storeSettings.storeName.trim().split(/\s+/);
  const first = parts[0] || 'حاتي';
  const rest = parts.slice(1).join(' ');

  return (
    <footer
      className={`border-t border-[#FAF3EC]/[0.09] bg-[#130405]/85 ${
        hasFloatingCart ? 'pb-40 md:pb-20' : 'pb-24 md:pb-0'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          {storeSettings.logoImage ? (
            <img
              src={storeSettings.logoImage}
              alt={storeSettings.storeName}
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-full object-cover border border-[#D9B372]/50"
            />
          ) : (
            <AnimatedFlameIcon className="w-5 h-5" />
          )}
          <span className="font-brand text-xl font-bold text-[#FAF3EC]">
            {first} {rest && <span className="text-[#D9B372]">{rest}</span>}
          </span>
          <span className="text-xs text-[#A98F89] mr-2">© 2026</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {/* External Google Account Review CTA (no reviews stored or displayed on-site) */}
          <a
            href={storeSettings.googleReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full glass-panel border-[#D9B372]/35 hover:border-[#D9B372] text-xs font-semibold text-[#FAF3EC] transition-all hover:scale-[1.02]"
          >
            <GoogleGIcon className="w-4 h-4 shrink-0" />
            <span>قيّم خدمتنا</span>
            <span className="inline-flex items-center gap-0.5 text-[#D9B372]">
              <Star className="w-3.5 h-3.5 fill-[#D9B372]" />
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-[#C9B3AE]" />
          </a>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-xs text-[#C9B3AE]">
          <button
            type="button"
            onClick={() => onNavigate('store', 'top')}
            className="hover:text-[#E8CE9A] transition-colors cursor-pointer"
          >
            الرئيسية
          </button>
          <button
            type="button"
            onClick={() => onNavigate('offers')}
            className="hover:text-[#E8CE9A] transition-colors cursor-pointer"
          >
            العروض
          </button>
          <button
            type="button"
            onClick={() => onNavigate('favorites')}
            className="hover:text-[#E8CE9A] transition-colors cursor-pointer"
          >
            المفضلة
          </button>
        </nav>
      </div>
    </footer>
  );
};
