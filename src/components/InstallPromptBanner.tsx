import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { StoreSettings } from '../types';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface InstallPromptBannerProps {
  storeSettings: StoreSettings;
}

export const InstallPromptBanner: React.FC<InstallPromptBannerProps> = ({ storeSettings }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  // Never show when already installed as an app or dismissed for this visit
  if (isInstalled || dismissed) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <div className="relative z-40 w-full bg-[#240709]/95 border-b border-[#D9B372]/25 px-3 py-1.5 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="إخفاء رسالة التثبيت"
              className="w-6 h-6 rounded-full text-[#C9B3AE] hover:text-white inline-flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
            <img
              src={storeSettings.logoImage || `${import.meta.env.BASE_URL}pwa-192x192.png`}
              alt={storeSettings.storeName}
              className="w-6 h-6 rounded-md object-cover border border-[#D9B372]/45 shrink-0"
            />
            <span className="text-[11px] sm:text-xs font-medium text-[#FAF3EC] truncate">
              ثبّت تطبيق <strong className="text-[#E8CE9A]">{storeSettings.storeName}</strong> على هاتفك
            </span>
          </div>

          <button
            type="button"
            onClick={handleInstallClick}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#D9B372] hover:bg-[#E8CE9A] text-[#240608] text-[11px] font-bold shrink-0 cursor-pointer transition-colors"
          >
            <Download className="w-3 h-3" />
            <span>تثبيت</span>
          </button>
        </div>
      </div>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-xs rounded-3xl glass-panel border-[#D9B372]/35 p-5 text-center space-y-3.5 anim-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#D9B372]/18 border border-[#D9B372]/40 text-[#E8CE9A] flex items-center justify-center">
              {isIOS ? <Share className="w-5 h-5" /> : <Smartphone className="w-5 h-5" />}
            </div>
            <h3 className="text-base font-bold text-[#FAF3EC]">تثبيت تطبيق {storeSettings.storeName}</h3>
            {isIOS ? (
              <p className="text-xs text-[#DFCCC5] leading-relaxed">
                1. اضغط على زر <strong className="text-[#E8CE9A]">مشاركة (Share)</strong> في متصفح Safari.
                <br />
                2. اختر <strong className="text-[#E8CE9A]">إضافة إلى الشاشة الرئيسية</strong>.
              </p>
            ) : (
              <p className="text-xs text-[#DFCCC5] leading-relaxed">
                1. اضغط على قائمة المتصفح <strong className="text-[#E8CE9A]">(⋮)</strong> أعلى الشاشة.
                <br />
                2. اختر <strong className="text-[#E8CE9A]">تثبيت التطبيق</strong> أو{' '}
                <strong className="text-[#E8CE9A]">إضافة إلى الشاشة الرئيسية</strong>.
              </p>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="btn-brand-glow w-full py-2.5 rounded-full text-xs font-bold text-white cursor-pointer"
            >
              حسناً
            </button>
          </div>
        </div>
      )}
    </>
  );
};
