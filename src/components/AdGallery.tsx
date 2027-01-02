import React, { useState } from 'react';
import { Check, Copy, Download, ExternalLink, Maximize2, X } from 'lucide-react';

interface AdAsset {
  id: string;
  title: string;
  ratio: string;
  usage: string;
  filename: string;
  src: string;
  aspectClass: string;
}

const AD_ASSETS: AdAsset[] = [
  {
    id: 'final-offers',
    title: 'الحملة النهائية 1 — أقوى العروض (صواني ووجبات عائلية)',
    ratio: '1:1',
    usage: 'تصميم 1:1 فاخر موحّد الهوية مصمم من لقطتك النظيفة مع إطار ذهبي ناعم ووسم خصم 15%',
    filename: 'haty-final-offers-1x1.jpg',
    src: '/assets/ads/haty-final-offers-1x1.jpg',
    aspectClass: 'aspect-square',
  },
  {
    id: 'final-home',
    title: 'الحملة النهائية 2 — حاتي الشيخ (أشهى مشويات على الفحم)',
    ratio: '1:1',
    usage: 'تصميم 1:1 فاخر موحّد الهوية يعرض الصفحة الرئيسية كاملة مع ميدالية كفتة وأيقونة شواء',
    filename: 'haty-final-home-1x1.jpg',
    src: '/assets/ads/haty-final-home-1x1.jpg',
    aspectClass: 'aspect-square',
  },
  {
    id: 'final-cart',
    title: 'الحملة النهائية 3 — اطلب بسهولة (سلة سريعة وتوصيل لبابك)',
    ratio: '1:1',
    usage: 'تصميم 1:1 فاخر موحّد الهوية يعرض السلة كاملة بدون قص مع شنطة توصيل ثلاثية الأبعاد',
    filename: 'haty-final-cart-1x1.jpg',
    src: '/assets/ads/haty-final-cart-1x1.jpg',
    aspectClass: 'aspect-square',
  },
  {
    id: 'final-checkout',
    title: 'الحملة النهائية 4 — استلم براحتك (من المحل · سفره · توصيل)',
    ratio: '1:1',
    usage: 'تصميم 1:1 فاخر موحّد الهوية يعرض شاشة إتمام الطلب كاملة مع أيقونات 3D بارزة خارج الإطار',
    filename: 'haty-final-checkout-1x1.jpg',
    src: '/assets/ads/haty-final-checkout-1x1.jpg',
    aspectClass: 'aspect-square',
  },
  {
    id: 'poster-home',
    title: 'حاتي الشيخ — أشهى مشويات على الفحم',
    ratio: '1:1',
    usage: 'بوستر إعلاني مربع ستايل App Store للشاشة الرئيسية (بدون شريط المتصفح أو أيقونات الأداة)',
    filename: 'haty-poster-home-1x1.jpg',
    src: '/assets/ads/haty-poster-home-1x1.jpg',
    aspectClass: 'aspect-square',
  },
  {
    id: 'poster-offers',
    title: 'أقوى العروض — صواني ووجبات عائلية',
    ratio: '1:1',
    usage: 'بوستر إعلاني مربع بخصم 15% بارز مع ميدالية دائرية لصينية حاتي الشيخ الملكية',
    filename: 'haty-poster-offers-1x1.jpg',
    src: '/assets/ads/haty-poster-offers-1x1.jpg',
    aspectClass: 'aspect-square',
  },
  {
    id: 'poster-cart',
    title: 'اطلب بسهولة — سلة سريعة وتوصيل لبابك',
    ratio: '1:1',
    usage: 'بوستر إعلاني مربع يبرز السلة مع زر متابعة إتمام الطلب بارز ثلاثي الأبعاد',
    filename: 'haty-poster-cart-1x1.jpg',
    src: '/assets/ads/haty-poster-cart-1x1.jpg',
    aspectClass: 'aspect-square',
  },
  {
    id: 'poster-checkout',
    title: 'استلم براحتك — من المحل · سفره · توصيل',
    ratio: '1:1',
    usage: 'بوستر إعلاني مربع بأيقونات الاستلام ثلاثية الأبعاد البارزة خارج الإطار',
    filename: 'haty-poster-checkout-1x1.jpg',
    src: '/assets/ads/haty-poster-checkout-1x1.jpg',
    aspectClass: 'aspect-square',
  },
  {
    id: 'showcase',
    title: 'إعلان عريض ثلاثي الشاشات',
    ratio: '16:9',
    usage: 'للبنرات الرئيسية، غلاف فيسبوك، وإعلانات يوتيوب',
    filename: 'haty-app-showcase-16x9.jpg',
    src: '/assets/ads/haty-app-showcase-16x9.jpg',
    aspectClass: 'aspect-video',
  },
  {
    id: 'story',
    title: 'ستوري عمودي للسوشيال ميديا',
    ratio: '9:16',
    usage: 'لإنستغرام ستوري، تيك توك، وحالات واتساب مع مساحة علوية للنص',
    filename: 'haty-app-story-9x16.jpg',
    src: '/assets/ads/haty-app-story-9x16.jpg',
    aspectClass: 'aspect-[9/16] max-h-[360px] mx-auto',
  },
  {
    id: 'checkout',
    title: 'موك أب مربع (إتمام الطلب والعروض)',
    ratio: '1:1',
    usage: 'لمنشورات إنستغرام وفيسبوك لإبراز أيقونات 3D للاستلام',
    filename: 'haty-app-checkout-1x1.jpg',
    src: '/assets/ads/haty-app-checkout-1x1.jpg',
    aspectClass: 'aspect-square',
  },
  {
    id: 'overview',
    title: 'عرض تقديمي فاخر',
    ratio: '4:3',
    usage: 'لاستعراض التطبيق في المنشورات أو العروض التقديمية',
    filename: 'haty-app-overview-4x3.jpg',
    src: '/assets/ads/haty-app-overview-4x3.jpg',
    aspectClass: 'aspect-[4/3]',
  },
];

export const AdGallery: React.FC = () => {
  const [selected, setSelected] = useState<AdAsset | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyLink = async (asset: AdAsset) => {
    const fullUrl = `${window.location.origin}${asset.src}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedId(asset.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === asset.id ? null : prev)), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl glass-panel p-6 sm:p-8">
        <h2 className="text-xl font-bold text-[#FAF3EC] mb-2">
          صور الإعلانات (App Design Screen)
        </h2>
        <p className="text-sm text-[#C9B3AE] max-w-2xl leading-relaxed">
          تصاميم إعلانية جاهزة لموقع حاتي الشيخ بمقاسات السوشيال ميديا المختلفة. يمكنك معاينة أي صورة
          بالحجم الكامل أو تحميلها مباشرة أو نسخ رابطها.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {AD_ASSETS.map((asset) => (
          <div
            key={asset.id}
            className="rounded-3xl glass-panel overflow-hidden flex flex-col border border-white/[0.08]"
          >
            <button
              type="button"
              onClick={() => setSelected(asset)}
              className="group relative bg-[#120405] overflow-hidden cursor-pointer flex items-center justify-center p-2"
              aria-label={`معاينة ${asset.title}`}
            >
              <img
                src={asset.src}
                alt={asset.title}
                referrerPolicy="no-referrer"
                className={`w-full rounded-2xl object-cover transition-transform duration-300 group-hover:scale-[1.02] ${asset.aspectClass}`}
              />
              <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-black/70 backdrop-blur-sm border border-white/15 px-3 py-1 text-[11px] font-bold text-[#E6C994]">
                {asset.ratio}
              </span>
              <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute inset-0 bg-black/35 flex items-center justify-center">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#2A080B]/90 border border-[#D9B372]/50 px-4 py-2 text-xs font-bold text-white">
                  <Maximize2 className="w-4 h-4 text-[#D9B372]" />
                  معاينة بالحجم الكامل
                </span>
              </span>
            </button>

            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-[#FAF3EC] mb-1">{asset.title}</h3>
                <p className="text-xs text-[#C9B3AE] leading-relaxed">{asset.usage}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={asset.src}
                  download={asset.filename}
                  className="btn-brand-glow inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-white flex-1 min-w-[130px]"
                >
                  <Download className="w-3.5 h-3.5" />
                  تحميل الصورة
                </a>
                <a
                  href={asset.src}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-[#EADBC4] bg-white/[0.06] border border-white/[0.12] hover:bg-white/[0.12] transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  فتح
                </a>
                <button
                  type="button"
                  onClick={() => handleCopyLink(asset)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-[#EADBC4] bg-white/[0.06] border border-white/[0.12] hover:bg-white/[0.12] transition-colors cursor-pointer"
                >
                  {copiedId === asset.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      تم النسخ
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      نسخ الرابط
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-[120] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative max-w-5xl w-full rounded-3xl bg-[#1A0507] border border-white/15 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-white/10">
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-[#FAF3EC] truncate">
                  {selected.title} ({selected.ratio})
                </h3>
                <p className="text-xs text-[#C9B3AE] truncate">{selected.usage}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={selected.src}
                  download={selected.filename}
                  className="btn-brand-glow inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold text-white"
                >
                  <Download className="w-3.5 h-3.5" />
                  تحميل
                </a>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                  aria-label="إغلاق"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-4 flex items-center justify-center bg-[#0D0203] max-h-[80vh] overflow-auto">
              <img
                src={selected.src}
                alt={selected.title}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto rounded-2xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
