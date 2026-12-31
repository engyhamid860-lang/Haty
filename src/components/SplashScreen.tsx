import React, { useEffect, useState } from 'react';
import { StoreSettings } from '../types';
import { AnimatedFlameIcon } from './AnimatedIcons';

interface SplashScreenProps {
  storeSettings: StoreSettings;
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ storeSettings, onFinish }) => {
  const [closing, setClosing] = useState(false);

  const dismiss = () => {
    if (closing) return;
    setClosing(true);
    window.setTimeout(onFinish, 480);
  };

  useEffect(() => {
    const t1 = window.setTimeout(() => setClosing(true), 3000);
    const t2 = window.setTimeout(onFinish, 3500);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onFinish]);

  const parts = storeSettings.storeName.trim().split(/\s+/);
  const firstWord = parts[0] || 'حياتي';
  const restWords = parts.slice(1).join(' ');

  return (
    <div
      role="dialog"
      aria-label={`مرحباً بكم في ${storeSettings.storeName}`}
      onClick={dismiss}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center px-6 cursor-pointer select-none transition-all duration-500 ease-out ${
        closing ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      style={{
        backgroundColor: '#160506',
        backgroundImage:
          'radial-gradient(circle at 50% 42%, rgba(138, 26, 28, 0.55) 0%, rgba(44, 9, 12, 0.88) 48%, rgba(14, 3, 4, 0.99) 100%)',
      }}
    >
      {/* Royal Crest Logo with glowing gold halo */}
      <div className="relative mb-6 flex items-center justify-center">
        <div
          aria-hidden="true"
          className="absolute w-36 h-36 rounded-full border border-[#D9B372]/35 anim-splash-ring"
        />
        <div
          aria-hidden="true"
          className="absolute w-44 h-44 rounded-full bg-[#D9B372]/12 blur-2xl"
        />
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 border-[#D9B372]/75 bg-[#7A1818] shadow-[0_20px_50px_-10px_rgba(0,0,0,0.8)] flex items-center justify-center">
          {storeSettings.logoImage ? (
            <img
              src={storeSettings.logoImage}
              alt={storeSettings.storeName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <AnimatedFlameIcon className="w-12 h-12" />
          )}
        </div>
      </div>

      {/* Royal Animated Brand Name (opens & closes gracefully) */}
      <div className="flex items-center gap-3 mb-2">
        <span
          aria-hidden="true"
          className="w-7 h-px bg-gradient-to-l from-[#D9B372] to-transparent anim-brand-wing"
        />
        <h1 className="font-brand text-4xl sm:text-5xl font-bold text-[#FAF3EC] leading-snug anim-brand-open-close drop-shadow-[0_6px_18px_rgba(0,0,0,0.65)]">
          {firstWord}{' '}
          {restWords && <span className="text-[#E8CE9A]">{restWords}</span>}
        </h1>
        <span
          aria-hidden="true"
          className="w-7 h-px bg-gradient-to-r from-[#D9B372] to-transparent anim-brand-wing"
        />
      </div>

      <p className="text-xs sm:text-sm text-[#D6C2BC] tracking-wide mb-8">
        أصالة الطعم وجودة الضيافة
      </p>

      {/* Thin luxury gold shimmer line */}
      <div className="w-40 h-[2px] rounded-full bg-[#FAF3EC]/12 overflow-hidden">
        <div className="h-full w-full rounded-full bg-gradient-to-l from-[#FAF3EC] via-[#D9B372] to-[#9E1F22] anim-splash-bar" />
      </div>
    </div>
  );
};
