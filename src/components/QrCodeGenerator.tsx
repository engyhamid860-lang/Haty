import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, ExternalLink, Printer, QrCode, RotateCcw } from 'lucide-react';
import { StoreSettings } from '../types';

interface QrCodeGeneratorProps {
  storeSettings: StoreSettings;
}

type QrPreset = 'home' | 'offers' | 'staff';

function getDefaultBaseUrl(): string {
  if (typeof window === 'undefined') return 'https://example.com/';
  return `${window.location.origin}${window.location.pathname}`;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export const QrCodeGenerator: React.FC<QrCodeGeneratorProps> = ({ storeSettings }) => {
  const defaultBase = useMemo(() => getDefaultBaseUrl(), []);
  const [preset, setPreset] = useState<QrPreset>('home');
  const [customUrl, setCustomUrl] = useState<string>(defaultBase);
  const [subtitle, setSubtitle] = useState('امسح الباركود لتصفّح المنيو والطلب فوراً');
  const [tableLabel, setTableLabel] = useState('');
  const [colorMode, setColorMode] = useState<'brand' | 'classic'>('brand');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrError, setQrError] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [downloadingCard, setDownloadingCard] = useState(false);

  const safeUrl = customUrl.trim() || defaultBase;
  const qrDarkColor = colorMode === 'brand' ? '#4E0D12' : '#160506';

  const applyPreset = (nextPreset: QrPreset) => {
    setPreset(nextPreset);
    const baseClean = safeUrl.split('#')[0];
    if (nextPreset === 'home') {
      setCustomUrl(baseClean);
      setSubtitle('امسح الباركود لتصفّح المنيو والطلب فوراً');
    } else if (nextPreset === 'offers') {
      setCustomUrl(`${baseClean}#offers`);
      setSubtitle('امسح الباركود لمشاهدة أحدث العروض والخصومات');
    } else {
      setCustomUrl(`${baseClean}#staff`);
      setSubtitle('بوابة استقبال الطلبات الخاصة بفريق العمل');
    }
  };

  useEffect(() => {
    let active = true;
    const generate = async () => {
      try {
        setQrError('');
        const dataUrl = await QRCode.toDataURL(safeUrl, {
          width: 760,
          margin: 2,
          errorCorrectionLevel: 'H',
          color: {
            dark: qrDarkColor,
            light: '#FFFFFF',
          },
        });
        if (active) setQrDataUrl(dataUrl);
      } catch {
        if (active) {
          setQrDataUrl('');
          setQrError('تعذّر إنشاء الباركود، تأكد من صحة الرابط.');
        }
      }
    };
    void generate();
    return () => {
      active = false;
    };
  }, [safeUrl, qrDarkColor]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(safeUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadQrOnly = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    const suffix = tableLabel.trim() ? `-table-${tableLabel.trim()}` : `-${preset}`;
    a.download = `qr-haty-alsheikh${suffix}.png`;
    a.click();
  };

  const handleDownloadCard = async () => {
    if (!qrDataUrl) return;
    setDownloadingCard(true);
    try {
      const width = 1080;
      const height = 1380;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Rich burgundy radial background
      const bg = ctx.createRadialGradient(width / 2, 260, 40, width / 2, height / 2, 920);
      bg.addColorStop(0, '#5E1115');
      bg.addColorStop(0.55, '#2A080B');
      bg.addColorStop(1, '#140405');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Decorative double gold frame
      ctx.strokeStyle = 'rgba(217, 179, 114, 0.55)';
      ctx.lineWidth = 4;
      roundRect(ctx, 44, 44, width - 88, height - 88, 56);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(217, 179, 114, 0.22)';
      ctx.lineWidth = 2;
      roundRect(ctx, 64, 64, width - 128, height - 128, 44);
      ctx.stroke();

      // Store logo (optional circle)
      const logoImg = await loadImage(storeSettings.logoImage);
      let cursorY = 128;
      if (logoImg) {
        const radius = 68;
        ctx.save();
        ctx.beginPath();
        ctx.arc(width / 2, cursorY + radius, radius, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fillStyle = '#7A1818';
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#D9B372';
        ctx.stroke();
        ctx.clip();
        ctx.drawImage(logoImg, width / 2 - radius, cursorY, radius * 2, radius * 2);
        ctx.restore();
        cursorY += radius * 2 + 44;
      } else {
        cursorY += 40;
      }

      // Store title
      ctx.direction = 'rtl';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FAF3EC';
      ctx.font = 'bold 84px "Aref Ruqaa", "IBM Plex Sans Arabic", serif';
      ctx.fillText(storeSettings.storeName, width / 2, cursorY + 46);
      cursorY += 92;

      // Subtle gold divider line
      const lineGrad = ctx.createLinearGradient(width / 2 - 220, 0, width / 2 + 220, 0);
      lineGrad.addColorStop(0, 'rgba(217,179,114,0)');
      lineGrad.addColorStop(0.5, 'rgba(217,179,114,0.9)');
      lineGrad.addColorStop(1, 'rgba(217,179,114,0)');
      ctx.fillStyle = lineGrad;
      ctx.fillRect(width / 2 - 220, cursorY, 440, 3);
      cursorY += 38;

      // Subtitle
      ctx.fillStyle = '#E8CE9A';
      ctx.font = '600 32px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(subtitle.trim() || 'امسح الباركود لتصفّح المنيو والطلب فوراً', width / 2, cursorY + 26);
      cursorY += 74;

      // Table badge (if specified)
      if (tableLabel.trim()) {
        const badgeText = `طاولة / سفره: ${tableLabel.trim()}`;
        ctx.font = '700 30px "IBM Plex Sans Arabic", sans-serif';
        const metrics = ctx.measureText(badgeText);
        const bw = Math.min(width - 220, Math.max(260, metrics.width + 76));
        const bh = 62;
        ctx.fillStyle = 'rgba(217, 179, 114, 0.2)';
        ctx.strokeStyle = 'rgba(217, 179, 114, 0.7)';
        ctx.lineWidth = 2.5;
        roundRect(ctx, width / 2 - bw / 2, cursorY, bw, bh, 31);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FAF3EC';
        ctx.fillText(badgeText, width / 2, cursorY + 41);
        cursorY += bh + 44;
      }

      // White rounded frame for QR code
      const qrBoxSize = tableLabel.trim() ? 560 : 620;
      const qrX = (width - qrBoxSize) / 2;
      const qrY = cursorY;
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
      ctx.shadowBlur = 40;
      ctx.shadowOffsetY = 16;
      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, qrX, qrY, qrBoxSize, qrBoxSize, 42);
      ctx.fill();
      ctx.restore();

      const qrImg = await loadImage(qrDataUrl);
      if (qrImg) {
        const pad = 28;
        ctx.drawImage(qrImg, qrX + pad, qrY + pad, qrBoxSize - pad * 2, qrBoxSize - pad * 2);
      }

      // Footer URL caption
      ctx.direction = 'ltr';
      ctx.fillStyle = 'rgba(232, 206, 154, 0.85)';
      ctx.font = '500 24px "IBM Plex Sans Arabic", sans-serif';
      const displayUrl = safeUrl.replace(/^https?:\/\//, '');
      const truncatedUrl = displayUrl.length > 52 ? `${displayUrl.slice(0, 50)}…` : displayUrl;
      ctx.fillText(truncatedUrl, width / 2, height - 110);

      const finalUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = finalUrl;
      const suffix = tableLabel.trim() ? `-table-${tableLabel.trim()}` : `-${preset}`;
      a.download = `menu-card-haty-alsheikh${suffix}.png`;
      a.click();
    } finally {
      setDownloadingCard(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_390px] gap-6 items-start">
      {/* Controls */}
      <div className="rounded-3xl glass-panel p-6 space-y-5 border-[#D9B372]/30 hs-no-print">
        <div>
          <h2 className="text-xl font-bold text-[#FAF3EC] flex items-center gap-2">
            <QrCode className="w-5 h-5 text-[#D9B372]" />
            <span>باركود الموقع (QR Code)</span>
          </h2>
          <p className="text-xs text-[#C9B3AE] mt-1">
            أنشئ باركود احترافي جاهز للطباعة على الطاولات والأكياس والمنشورات لفتح الموقع مباشرة بكاميرا الهاتف.
          </p>
        </div>

        {/* Presets */}
        <div>
          <span className="block text-xs font-semibold text-[#E6D6CF] mb-2">
            الصفحة التي يفتحها الباركود
          </span>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['home', 'المنيو الرئيسي'],
                ['offers', 'صفحة العروض'],
                ['staff', 'بوابة الاستاف'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => applyPreset(key)}
                className={`px-3 py-2.5 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                  preset === key
                    ? 'bg-[#D9B372]/22 border-[#D9B372] text-[#FAF3EC]'
                    : 'bg-[#2A0B0E] border-white/[0.1] text-[#C9B3AE] hover:border-[#D9B372]/45'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* URL input */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-[#E6D6CF]">رابط الموقع داخل الباركود</label>
            <button
              type="button"
              onClick={() => {
                setPreset('home');
                setCustomUrl(defaultBase);
              }}
              className="inline-flex items-center gap-1 text-[11px] text-[#E8CE9A] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>استعادة رابط الموقع الحالي</span>
            </button>
          </div>
          <div className="flex gap-2">
            <input
              type="url"
              dir="ltr"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder="https://example.com/"
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-2xl bg-[#2A0B0E] border border-white/[0.12] text-sm text-left text-[#FAF3EC] placeholder:text-[#A98F89] focus:outline-none focus:border-[#D9B372]"
            />
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="px-4 py-2.5 rounded-2xl bg-white/[0.08] border border-white/[0.12] hover:bg-white/[0.14] text-xs font-semibold text-[#FAF3EC] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#6CE0A0]" />
                  <span>تم</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>نسخ</span>
                </>
              )}
            </button>
          </div>
          <p className="text-[11px] text-[#A98F89] mt-1.5">
            إذا نشرت الموقع على رابط GitHub Pages أو دومين خاص، الصقه هنا قبل التحميل أو الطباعة.
          </p>
        </div>

        {/* Customization */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#E6D6CF] mb-1.5">
              العبارة أسفل الاسم
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="امسح الباركود لتصفّح المنيو..."
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#2A0B0E] border border-white/[0.1] text-xs text-[#FAF3EC] focus:outline-none focus:border-[#D9B372]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#E6D6CF] mb-1.5">
              رقم الطاولة / السفره (اختياري)
            </label>
            <input
              type="text"
              value={tableLabel}
              onChange={(e) => setTableLabel(e.target.value)}
              placeholder="مثال: 1 أو عائلي"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#2A0B0E] border border-white/[0.1] text-xs text-[#FAF3EC] focus:outline-none focus:border-[#D9B372]"
            />
          </div>
        </div>

        {/* Color theme */}
        <div>
          <span className="block text-xs font-semibold text-[#E6D6CF] mb-2">لون الباركود</span>
          <div className="inline-flex gap-2">
            <button
              type="button"
              onClick={() => setColorMode('brand')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border cursor-pointer ${
                colorMode === 'brand'
                  ? 'bg-[#D9B372]/22 border-[#D9B372] text-[#FAF3EC]'
                  : 'bg-[#2A0B0E] border-white/[0.1] text-[#C9B3AE]'
              }`}
            >
              <span className="w-3.5 h-3.5 rounded-full bg-[#4E0D12] border border-[#D9B372]" />
              <span>عنابي ملكي</span>
            </button>
            <button
              type="button"
              onClick={() => setColorMode('classic')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border cursor-pointer ${
                colorMode === 'classic'
                  ? 'bg-[#D9B372]/22 border-[#D9B372] text-[#FAF3EC]'
                  : 'bg-[#2A0B0E] border-white/[0.1] text-[#C9B3AE]'
              }`}
            >
              <span className="w-3.5 h-3.5 rounded-full bg-[#160506] border border-white/40" />
              <span>أسود كلاسيكي</span>
            </button>
          </div>
        </div>

        {qrError && (
          <div className="p-3 rounded-2xl bg-[#B82520]/25 border border-[#FF948A]/40 text-xs text-[#FFD0CB]">
            {qrError}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2.5 pt-2">
          <button
            type="button"
            disabled={!qrDataUrl || downloadingCard}
            onClick={() => void handleDownloadCard()}
            className="btn-brand-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-[#FAF3EC] disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{downloadingCard ? 'جارٍ التجهيز...' : 'تحميل كارت الطباعة (PNG)'}</span>
          </button>

          <button
            type="button"
            disabled={!qrDataUrl}
            onClick={handleDownloadQrOnly}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.08] border border-white/[0.14] hover:bg-white/[0.14] text-xs font-semibold text-[#FAF3EC] disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#D9B372]" />
            <span>تحميل الباركود فقط</span>
          </button>

          <button
            type="button"
            disabled={!qrDataUrl}
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#D9B372]/18 border border-[#D9B372]/45 hover:bg-[#D9B372]/28 text-xs font-semibold text-[#E8CE9A] disabled:opacity-50 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة الكارت</span>
          </button>

          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-transparent border border-white/[0.12] hover:border-[#D9B372]/50 text-xs font-semibold text-[#C9B3AE] hover:text-[#FAF3EC]"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>تجربة الرابط</span>
          </a>
        </div>
      </div>

      {/* Live Printable Table Card Preview */}
      <div className="hs-qr-print-wrap flex justify-center">
        <div
          className="hs-qr-print-sheet w-full max-w-[360px] rounded-[28px] p-6 text-center space-y-4 border-2 border-[#D9B372]/55 shadow-2xl"
          style={{
            background:
              'radial-gradient(circle at 50% 18%, #5E1115 0%, #2A080B 56%, #140405 100%)',
          }}
        >
          {storeSettings.logoImage && (
            <div className="w-16 h-16 mx-auto rounded-full overflow-hidden border-2 border-[#D9B372] bg-[#7A1818] shadow-lg">
              <img
                src={storeSettings.logoImage}
                alt={storeSettings.storeName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div>
            <h3 className="font-brand text-4xl font-bold text-[#FAF3EC] leading-[1.35]">
              {storeSettings.storeName}
            </h3>
            <div className="mx-auto mt-1 h-px w-36 bg-gradient-to-l from-transparent via-[#D9B372] to-transparent" />
            <p className="mt-2.5 text-xs font-semibold text-[#E8CE9A] leading-relaxed">
              {subtitle.trim() || 'امسح الباركود لتصفّح المنيو والطلب فوراً'}
            </p>
          </div>

          {tableLabel.trim() && (
            <div className="inline-flex items-center justify-center px-4 py-1 rounded-full bg-[#D9B372]/20 border border-[#D9B372]/60 text-xs font-bold text-[#FAF3EC]">
              طاولة / سفره: {tableLabel.trim()}
            </div>
          )}

          <div className="mx-auto w-[236px] h-[236px] rounded-[24px] bg-white p-3 shadow-2xl flex items-center justify-center">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`باركود ${storeSettings.storeName}`}
                className="w-full h-full object-contain"
              />
            ) : (
              <QrCode className="w-20 h-20 text-[#7A1818]/35" />
            )}
          </div>

          <p className="text-[10px] text-[#E8CE9A]/85 break-all leading-relaxed" dir="ltr">
            {safeUrl.replace(/^https?:\/\//, '')}
          </p>
        </div>
      </div>
    </div>
  );
};
