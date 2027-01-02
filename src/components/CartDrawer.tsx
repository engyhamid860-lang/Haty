import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Minus, Plus, Search, Trash2, Users, X } from 'lucide-react';
import {
  CartItem,
  FULFILLMENT_META,
  FulfillmentMethod,
  Order,
  SIZE_META,
  StoreSettings,
  extractGuestCountLabel,
  formatGuestCount,
  getFulfillmentLabel,
} from '../types';
import { formatCurrency, formatTimeArabic12h } from '../lib/storage';
import { AnimatedBagIcon, SignatureDrinkIllustration } from './AnimatedIcons';
import { Fulfillment3DIcon } from './Fulfillment3DIcon';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  storeSettings: StoreSettings;
  storeOpen: boolean;
  onStoreClosedClick?: () => void;
  onClose: () => void;
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onTrackOrder: (orderId: string) => void;
  onSubmitOrder: (payload: {
    customerName: string;
    phone: string;
    city: string;
    address: string;
    paymentMethod: FulfillmentMethod;
    notes: string;
  }) => Promise<Order>;
}

type DrawerStep = 'cart' | 'checkout' | 'confirmed';

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  storeSettings,
  storeOpen,
  onStoreClosedClick,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onTrackOrder,
  onSubmitOrder,
}) => {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [fulfillmentMethod, setFulfillmentMethod] = useState<FulfillmentMethod>('delivery');
  const [guestCount, setGuestCount] = useState<number>(2);
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [sheetAnimatedIn, setSheetAnimatedIn] = useState(false);
  const dragStartYRef = useRef<number | null>(null);
  const dragStartTimeRef = useRef<number>(0);
  const dragMovedRef = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      setDragY(0);
      setIsDragging(false);
      setSheetAnimatedIn(false);
      dragStartYRef.current = null;
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isDelivery = fulfillmentMethod === 'delivery';
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const freeThreshold = storeSettings.freeShippingThreshold;
  const flatFee = storeSettings.shippingFee;
  const shippingFee =
    !isDelivery ||
    items.length === 0 ||
    flatFee === 0 ||
    (freeThreshold > 0 && subtotal >= freeThreshold)
      ? 0
      : flatFee;
  const total = subtotal + shippingFee;
  const remainingForFree = freeThreshold > 0 ? Math.max(0, freeThreshold - subtotal) : 0;

  const handleClose = () => {
    setDragY(0);
    setIsDragging(false);
    dragStartYRef.current = null;
    onClose();
    window.setTimeout(() => {
      if (step === 'confirmed') {
        setStep('cart');
        setConfirmedOrder(null);
      }
    }, 220);
  };

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button[data-close-btn="true"]')) return;
    setSheetAnimatedIn(true);
    dragStartYRef.current = e.clientY;
    dragStartTimeRef.current = Date.now();
    dragMovedRef.current = false;
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore pointer capture issues on older mobile webviews
    }
  };

  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartYRef.current === null) return;
    const delta = e.clientY - dragStartYRef.current;
    if (Math.abs(delta) > 6) {
      dragMovedRef.current = true;
    }
    setDragY(delta > 0 ? delta : 0);
  };

  const handleDragEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartYRef.current === null) return;
    const delta = e.clientY - dragStartYRef.current;
    const elapsed = Math.max(1, Date.now() - dragStartTimeRef.current);
    const velocity = delta / elapsed;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    dragStartYRef.current = null;
    setIsDragging(false);
    if (delta > 85 || (delta > 35 && velocity > 0.45)) {
      handleClose();
    } else {
      setDragY(0);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!storeOpen) {
      setFormError(
        storeSettings.closedMessage || 'المحل مغلق حالياً، نستقبل الطلبات خلال مواعيد العمل.'
      );
      return;
    }

    if (customerName.trim().length < 2) {
      setFormError('يرجى إدخال الاسم الكامل.');
      return;
    }
    if (phone.trim().length < 8) {
      setFormError('يرجى إدخال رقم جوال صحيح.');
      return;
    }
    if (isDelivery && city.trim().length < 2) {
      setFormError('يرجى إدخال المدينة.');
      return;
    }
    if (isDelivery && address.trim().length < 5) {
      setFormError('يرجى إدخال عنوان التوصيل.');
      return;
    }

    const safeGuestCount = Math.max(1, Math.min(50, Math.round(guestCount || 1)));
    const isTable = fulfillmentMethod === 'takeaway';
    if (isTable && (!Number.isFinite(safeGuestCount) || safeGuestCount < 1)) {
      setFormError('يرجى تحديد عدد الأفراد.');
      return;
    }

    setIsSubmitting(true);
    try {
      const order = await onSubmitOrder({
        customerName: customerName.trim(),
        phone: phone.trim(),
        city: isDelivery
          ? city.trim()
          : isTable
          ? `سفره`
          : FULFILLMENT_META[fulfillmentMethod].label,
        address: isDelivery
          ? address.trim()
          : isTable
          ? `عدد الأفراد: ${formatGuestCount(safeGuestCount)}`
          : FULFILLMENT_META[fulfillmentMethod].description,
        paymentMethod: fulfillmentMethod,
        notes: notes.trim(),
      });
      setConfirmedOrder(order);
      setCustomerName('');
      setPhone('');
      setCity('');
      setAddress('');
      setNotes('');
      setStep('confirmed');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'تعذّر إرسال الطلب حالياً.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="سلة الطلبات"
      className="fixed inset-0 z-[70] flex items-end sm:items-stretch justify-center sm:justify-end bg-black/70 backdrop-blur-sm"
      onClick={handleClose}
    >
      <aside
        onAnimationEnd={() => setSheetAnimatedIn(true)}
        style={
          sheetAnimatedIn
            ? {
                transform: `translateY(${dragY}px)`,
                transition: isDragging ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
              }
            : undefined
        }
        className={`w-full sm:max-w-[380px] max-h-[86dvh] sm:max-h-full sm:h-full rounded-t-[26px] sm:rounded-none overflow-hidden bg-[#1B0608] border-t sm:border-t-0 sm:border-r border-[#D9B372]/25 flex flex-col ${
          sheetAnimatedIn ? '' : 'anim-sheet-up sm:anim-drawer-in'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Single Unified Header + Interactive Drag Handle */}
        <div
          onPointerDown={handleDragStart}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
          onPointerCancel={handleDragEnd}
          className="px-4 pt-2.5 pb-3 border-b border-[#FAF3EC]/[0.09] shrink-0 bg-[#23080B] touch-none select-none cursor-grab active:cursor-grabbing"
        >
          <button
            type="button"
            onClick={() => {
              if (dragMovedRef.current) {
                dragMovedRef.current = false;
                return;
              }
              handleClose();
            }}
            aria-label="سحب أو اضغط لإغلاق السلة"
            className="sm:hidden flex items-center justify-center w-full pb-2.5 cursor-pointer"
          >
            <span className="w-11 h-1.5 rounded-full bg-[#FAF3EC]/35 hover:bg-[#FAF3EC]/55 transition-colors" />
          </button>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AnimatedBagIcon className="w-4 h-4 text-[#D9B372]" />
              <h2 className="text-sm sm:text-base font-bold text-[#FAF3EC]">
                {step === 'cart' && 'سلة الطلبات'}
                {step === 'checkout' && 'إتمام الطلب'}
                {step === 'confirmed' && 'تم تأكيد طلبك'}
              </h2>
            </div>

            <button
              type="button"
              data-close-btn="true"
              onClick={handleClose}
              aria-label="إغلاق السلة"
              className="w-8 h-8 rounded-full bg-[#FAF3EC]/[0.08] hover:bg-[#FAF3EC]/[0.16] text-[#FAF3EC] inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-3.5">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="py-3 text-center anim-fade-up">
              <div className="w-13 h-13 mx-auto mb-3 rounded-full bg-[#D9B372]/18 border border-[#D9B372]/40 text-[#E8CE9A] flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-[#FAF3EC] mb-1">
                وصـل طلبك إلى المطبخ
              </h3>
              <p className="text-xs text-[#C9B3AE] mb-4 leading-relaxed">
                بدأنا تجهيز طلبك في حاتي الشيخ، ويمكنك متابعة حالته لحظة بلحظة برقم الطلب.
              </p>

              <div className="text-right rounded-2xl glass-panel p-3.5 space-y-2 mb-4 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-[#FAF3EC]/[0.09]">
                  <span className="text-[#C9B3AE]">رقم الطلب</span>
                  <span className="text-lg font-bold text-[#E8CE9A] tabular-nums" dir="ltr">
                    {confirmedOrder.id}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#C9B3AE]">العميل</span>
                  <span className="text-[#FAF3EC] font-medium">{confirmedOrder.customerName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#C9B3AE]">طريقة الاستلام</span>
                  <span className="text-[#FAF3EC] font-medium">
                    {getFulfillmentLabel(confirmedOrder.paymentMethod)}
                  </span>
                </div>
                {confirmedOrder.paymentMethod === 'takeaway' &&
                  extractGuestCountLabel(confirmedOrder) && (
                    <div className="flex items-center justify-between">
                      <span className="text-[#C9B3AE]">عدد الأفراد</span>
                      <span className="text-[#E8CE9A] font-bold">
                        {extractGuestCountLabel(confirmedOrder)}
                      </span>
                    </div>
                  )}
                {confirmedOrder.paymentMethod === 'delivery' && (
                  <div className="flex items-center justify-between">
                    <span className="text-[#C9B3AE]">المدينة</span>
                    <span className="text-[#FAF3EC] font-medium">{confirmedOrder.city}</span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-2 border-t border-[#FAF3EC]/[0.09]">
                  <span className="font-bold text-[#FAF3EC]">الإجمالي</span>
                  <span className="font-bold text-[#E8CE9A] tabular-nums">
                    {formatCurrency(confirmedOrder.total)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const id = confirmedOrder.id;
                    handleClose();
                    onTrackOrder(id);
                  }}
                  className="btn-brand-glow w-full py-2.5 rounded-full text-xs font-bold text-[#FAF3EC] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>تتبع حالة الطلب</span>
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full py-2 rounded-full bg-white/[0.07] hover:bg-white/[0.12] text-xs font-semibold text-[#FAF3EC] cursor-pointer"
                >
                  العودة للقائمة
                </button>
              </div>
            </div>
          ) : step === 'checkout' ? (
            <form id="hs-checkout-form" onSubmit={handleSubmit} className="space-y-2.5">
              {!storeOpen && (
                <div
                  role="alert"
                  className="p-2.5 rounded-xl text-xs bg-[#B82520]/30 text-[#FFD0CB] border border-[#FF948A]/45 text-center space-y-0.5"
                >
                  <p className="font-bold">المحل مغلق حالياً</p>
                  <p className="text-[11px] text-[#FFE5E2]/90">
                    مواعيد العمل من {formatTimeArabic12h(storeSettings.openingTime)} إلى{' '}
                    {formatTimeArabic12h(storeSettings.closingTime)}
                  </p>
                </div>
              )}
              {formError && (
                <div
                  role="alert"
                  className="p-2.5 rounded-xl text-xs bg-[#B82520]/25 text-[#FFABA3] border border-[#FF948A]/40"
                >
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-[#E6D6CF] mb-1">
                    الاسم *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="الاسم الكامل"
                    className="w-full px-3 py-2 rounded-xl bg-[#2A0B0E] border border-[#FAF3EC]/[0.12] text-xs text-[#FAF3EC] placeholder:text-[#A98F89] focus:outline-none focus:border-[#D9B372]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#E6D6CF] mb-1">
                    رقم الجوال *
                  </label>
                  <input
                    type="tel"
                    required
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full px-3 py-2 rounded-xl bg-[#2A0B0E] border border-[#FAF3EC]/[0.12] text-xs text-right text-[#FAF3EC] placeholder:text-[#A98F89] focus:outline-none focus:border-[#D9B372] tabular-nums"
                  />
                </div>
              </div>

              <div>
                <span className="block text-[11px] font-semibold text-[#E6D6CF] mb-1.5">
                  طريقة استلام الطلب
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'dine_in', label: 'من المحل' },
                      { id: 'takeaway', label: 'سفره' },
                      { id: 'delivery', label: 'توصيل' },
                    ] as const
                  ).map(({ id, label }) => {
                    const active = fulfillmentMethod === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setFulfillmentMethod(id);
                          setFormError('');
                        }}
                        className={`flex flex-col items-center justify-center gap-1 px-1.5 py-2.5 rounded-2xl text-[11px] font-bold border transition-all duration-200 cursor-pointer ${
                          active
                            ? 'bg-gradient-to-b from-[#D9B372]/28 to-[#7A1818]/45 border-[#D9B372] text-[#FAF3EC] shadow-lg scale-[1.02]'
                            : 'bg-[#2A0B0E] border-[#FAF3EC]/[0.11] text-[#DFCCC5] hover:border-[#D9B372]/45'
                        }`}
                      >
                        <Fulfillment3DIcon
                          method={id}
                          className={`w-11 h-11 transition-transform duration-200 ${
                            active ? 'scale-105' : 'opacity-90'
                          }`}
                        />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
                {fulfillmentMethod === 'dine_in' && (
                  <p className="mt-1.5 text-[10px] text-[#6CE0A0] font-medium">
                    استلام الطلب من المحل — بدون رسوم توصيل.
                  </p>
                )}
                {fulfillmentMethod === 'takeaway' && (
                  <div className="mt-2 rounded-2xl bg-black/30 border border-[#D9B372]/35 p-3 space-y-2.5 anim-fade-up">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#E8CE9A]">
                        <Users className="w-3.5 h-3.5" />
                        <span>عدد الأفراد للسفره *</span>
                      </span>
                      <div className="inline-flex items-center gap-1.5 bg-[#2A0B0E] border border-[#D9B372]/35 rounded-full p-0.5">
                        <button
                          type="button"
                          onClick={() => setGuestCount((prev) => Math.max(1, prev - 1))}
                          aria-label="تقليل عدد الأفراد"
                          className="w-6 h-6 rounded-full hover:bg-white/[0.1] inline-flex items-center justify-center text-[#FAF3EC] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={50}
                          dir="ltr"
                          aria-label="عدد الأفراد"
                          value={guestCount}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            if (Number.isFinite(val)) {
                              setGuestCount(Math.max(1, Math.min(50, val)));
                            }
                          }}
                          className="w-9 bg-transparent text-center text-xs font-bold text-[#FAF3EC] tabular-nums focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setGuestCount((prev) => Math.min(50, prev + 1))}
                          aria-label="زيادة عدد الأفراد"
                          className="w-6 h-6 rounded-full hover:bg-white/[0.1] inline-flex items-center justify-center text-[#FAF3EC] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1">
                        {[2, 4, 6, 8].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setGuestCount(n)}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer transition-colors ${
                              guestCount === n
                                ? 'bg-[#D9B372] text-[#240608] border-[#D9B372]'
                                : 'bg-white/[0.06] text-[#DFCCC5] border-white/[0.1] hover:border-[#D9B372]/50'
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                      <span className="text-[10px] text-[#6CE0A0] font-semibold">
                        {formatGuestCount(guestCount)} · بدون توصيل
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {isDelivery && (
                <div className="grid grid-cols-[110px_1fr] gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#E6D6CF] mb-1">
                      المدينة *
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="القاهرة"
                      className="w-full px-3 py-2 rounded-xl bg-[#2A0B0E] border border-[#FAF3EC]/[0.12] text-xs text-[#FAF3EC] placeholder:text-[#A98F89] focus:outline-none focus:border-[#D9B372]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#E6D6CF] mb-1">
                      عنوان التوصيل *
                    </label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="الحي، الشارع، رقم الشقة"
                      className="w-full px-3 py-2 rounded-xl bg-[#2A0B0E] border border-[#FAF3EC]/[0.12] text-xs text-[#FAF3EC] placeholder:text-[#A98F89] focus:outline-none focus:border-[#D9B372]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold text-[#E6D6CF] mb-1">
                  ملاحظات (اختياري)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="بدون بصل / ملاحظات التجهيز..."
                  className="w-full px-3 py-2 rounded-xl bg-[#2A0B0E] border border-[#FAF3EC]/[0.12] text-xs text-[#FAF3EC] placeholder:text-[#A98F89] focus:outline-none focus:border-[#D9B372]"
                />
              </div>

              <button
                type="button"
                onClick={() => setStep('cart')}
                className="text-[11px] text-[#C9B3AE] hover:text-[#E8CE9A] underline underline-offset-4 cursor-pointer"
              >
                العودة لتعديل السلة
              </button>
            </form>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <div className="w-16 h-16 mb-4 rounded-full bg-[#FAF3EC]/[0.07] border border-[#D9B372]/25 text-[#D9B372] flex items-center justify-center">
                <AnimatedBagIcon className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-[#FAF3EC] mb-2">سلة طلباتك فارغة</h3>
              <p className="text-sm text-[#C9B3AE] max-w-xs mb-6">
                اختر وجباتك المفضلة من القائمة وخصّصها كما تحب.
              </p>
              <div className="flex flex-col gap-2.5 w-full max-w-[210px]">
                <button
                  type="button"
                  onClick={handleClose}
                  className="btn-brand-glow px-6 py-2.5 rounded-full text-sm font-semibold text-[#FAF3EC] cursor-pointer"
                >
                  تصفّح القائمة
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onTrackOrder('');
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-white/[0.07] hover:bg-white/[0.12] border border-[#D9B372]/35 text-xs font-semibold text-[#E8CE9A] transition-colors cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>تتبع حالة الطلب</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3.5">
              {isDelivery && (flatFee === 0 || freeThreshold > 0) && (
                <div className="px-4 py-2.5 rounded-2xl bg-[#D9B372]/12 border border-[#D9B372]/30 text-xs text-[#E8CE9A]">
                  {flatFee === 0
                    ? 'التوصيل مجاني لجميع الطلبات حالياً.'
                    : remainingForFree === 0
                    ? 'طلبك مؤهل للتوصيل المجاني السريع.'
                    : `أضف ${formatCurrency(remainingForFree)} للحصول على توصيل مجاني.`}
                </div>
              )}

              {items.map((item) => (
                <div
                  key={item.cartKey}
                  className="rounded-2xl glass-panel p-3.5 flex gap-3.5 items-center"
                >
                  <div className="w-20 h-16 rounded-xl overflow-hidden bg-[#210709] shrink-0">
                    {item.product.isDrinkIllustration || !item.product.image ? (
                      <SignatureDrinkIllustration />
                    ) : (
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#FAF3EC] truncate">
                        {item.product.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.cartKey)}
                        aria-label={`حذف ${item.product.name}`}
                        className="text-[#A98F89] hover:text-[#FF948A] p-0.5 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-[11px] text-[#C9B3AE] mb-2 truncate">
                      {item.sizeLabel || SIZE_META[item.selectedSize]?.label || item.selectedSize}
                      {item.selectedAddons.length > 0 &&
                        ` · ${item.selectedAddons.map((a) => a.label).join('، ')}`}
                    </p>

                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1.5 bg-[#FAF3EC]/[0.07] rounded-full px-1.5 py-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.cartKey, -1)}
                          aria-label="تقليل"
                          className="w-6 h-6 rounded-full hover:bg-[#FAF3EC]/12 inline-flex items-center justify-center text-[#FAF3EC] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-5 text-center text-xs font-bold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.cartKey, 1)}
                          aria-label="زيادة"
                          className="w-6 h-6 rounded-full hover:bg-[#FAF3EC]/12 inline-flex items-center justify-center text-[#FAF3EC] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-sm font-bold text-[#E8CE9A] tabular-nums">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Compact Footer Totals */}
        {step !== 'confirmed' && items.length > 0 && (
          <div className="px-4 py-3 border-t border-[#FAF3EC]/[0.09] bg-[#23080B] space-y-2 shrink-0">
            <div className="flex items-center justify-between text-xs text-[#C9B3AE]">
              <span>
                فرعي: <strong className="text-[#FAF3EC] tabular-nums">{formatCurrency(subtotal)}</strong>
                {' · '}
                {isDelivery ? (
                  <>
                    توصيل:{' '}
                    <strong className="text-[#FAF3EC] tabular-nums">
                      {shippingFee === 0 ? 'مجاني' : formatCurrency(shippingFee)}
                    </strong>
                  </>
                ) : (
                  <strong className="text-[#6CE0A0]">
                    {FULFILLMENT_META[fulfillmentMethod].label}
                  </strong>
                )}
              </span>
              <span className="text-sm font-bold text-[#E8CE9A] tabular-nums">
                {formatCurrency(total)}
              </span>
            </div>

            {step === 'cart' ? (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!storeOpen) {
                      onStoreClosedClick?.();
                      return;
                    }
                    setStep('checkout');
                  }}
                  className="btn-brand-glow w-full py-2.5 rounded-full text-xs sm:text-sm font-bold text-[#FAF3EC] cursor-pointer min-h-[42px]"
                >
                  متابعة إتمام الطلب
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onTrackOrder('');
                  }}
                  className="w-full py-2 rounded-full bg-white/[0.06] hover:bg-white/[0.11] border border-[#D9B372]/30 text-xs font-semibold text-[#E8CE9A] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>تتبع حالة الطلب</span>
                </button>
              </div>
            ) : (
              <button
                type="submit"
                form="hs-checkout-form"
                disabled={isSubmitting || !storeOpen}
                className="btn-brand-glow w-full py-2.5 rounded-full text-xs sm:text-sm font-bold text-[#FAF3EC] disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer min-h-[42px]"
              >
                {!storeOpen
                  ? 'المحل مغلق حالياً'
                  : isSubmitting
                  ? 'جارٍ الإرسال...'
                  : `تأكيد الطلب — ${formatCurrency(total)}`}
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
