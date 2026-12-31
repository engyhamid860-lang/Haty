import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChefHat,
  Clock,
  RefreshCw,
  Search,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { ORDER_STATUS_META, OrderStatus, PaymentMethodConfig, TrackedOrder } from '../types';
import {
  formatArabicDate,
  formatCurrency,
  getLastOrderId,
  trackOrderByNumber,
} from '../lib/storage';

interface OrderTrackingModalProps {
  isOpen: boolean;
  initialOrderId?: string;
  paymentMethods: PaymentMethodConfig[];
  onClose: () => void;
}

const STEPS: { key: OrderStatus; label: string; icon: React.ReactNode }[] = [
  { key: 'pending', label: 'تم الاستلام', icon: <Clock className="w-4 h-4" /> },
  { key: 'preparing', label: 'قيد التحضير', icon: <ChefHat className="w-4 h-4" /> },
  { key: 'shipped', label: 'في الطريق', icon: <Truck className="w-4 h-4" /> },
  { key: 'completed', label: 'تم التوصيل', icon: <CheckCircle2 className="w-4 h-4" /> },
];

export const OrderTrackingModal: React.FC<OrderTrackingModalProps> = ({
  isOpen,
  initialOrderId,
  paymentMethods,
  onClose,
}) => {
  const [orderInput, setOrderInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tracked, setTracked] = useState<TrackedOrder | null>(null);

  const performLookup = async (id: string) => {
    const clean = id.replace(/\D+/g, '').trim();
    if (!clean) {
      setError('أدخل رقم الطلب المكون من أرقام فقط.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const result = await trackOrderByNumber(clean);
      if (!result) {
        setTracked(null);
        setError(`لم يتم العثور على طلب رقم ${clean}. تأكد من الرقم وحاول مرة أخرى.`);
        return;
      }
      setTracked(result);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const candidate = (initialOrderId || getLastOrderId() || '').trim();
    if (candidate) {
      setOrderInput(candidate);
      void performLookup(candidate);
    } else {
      setTracked(null);
      setError('');
    }
  }, [isOpen, initialOrderId]);

  if (!isOpen) return null;

  const activeStepIndex = tracked
    ? Math.max(
        0,
        STEPS.findIndex((s) => s.key === tracked.status)
      )
    : -1;

  const paymentLabel = (id: string) =>
    paymentMethods.find((m) => m.id === id)?.label ||
    (id === 'cod' ? 'الكاشير' : id === 'instapay' ? 'إنستا باي' : id === 'vodafone_cash' ? 'فودافون كاش' : 'حساب بنكي');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="تتبع حالة الطلب"
      className="fixed inset-0 z-[75] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-[26px] sm:rounded-[26px] bg-[#1B0608] border border-[#D9B372]/30 shadow-2xl overflow-hidden anim-sheet-up max-h-[88dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 h-14 border-b border-[#FAF3EC]/[0.08] flex items-center justify-between bg-[#24080B] shrink-0">
          <h2 className="text-base font-bold text-[#FAF3EC]">تتبع حالة الطلب</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-8 h-8 rounded-full bg-white/[0.08] hover:bg-white/[0.16] text-[#FAF3EC] inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void performLookup(orderInput);
            }}
            className="flex items-center gap-2 min-w-0"
          >
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-[#A98F89] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="tel"
                inputMode="numeric"
                dir="ltr"
                value={orderInput}
                onChange={(e) => setOrderInput(e.target.value.replace(/\D+/g, ''))}
                placeholder="رقم الطلب (مثال: 300)"
                className="w-full h-10 pr-9 pl-3 rounded-full bg-[#2A0B0E] border border-white/[0.12] text-sm text-right text-[#FAF3EC] placeholder:text-[#A98F89] tabular-nums focus:outline-none focus:border-[#D9B372]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-brand-glow h-10 px-4 rounded-full text-xs font-bold text-white shrink-0 cursor-pointer disabled:opacity-60"
            >
              {loading ? '...' : 'بحث'}
            </button>
          </form>

          {error && (
            <div className="p-3 rounded-2xl bg-[#B82520]/22 border border-[#FF948A]/35 text-xs text-[#FFABA3] text-center">
              {error}
            </div>
          )}

          {tracked && (
            <div className="space-y-4 anim-fade-up">
              <div className="rounded-2xl glass-panel p-4 flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] text-[#C9B3AE] block">رقم الطلب</span>
                  <span className="text-2xl font-bold text-[#E8CE9A] tabular-nums" dir="ltr">
                    {tracked.id}
                  </span>
                  <p className="text-[11px] text-[#A98F89] mt-0.5">
                    {formatArabicDate(tracked.createdAt)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold border ${ORDER_STATUS_META[tracked.status].bgClass} ${ORDER_STATUS_META[tracked.status].textClass} ${ORDER_STATUS_META[tracked.status].borderClass}`}
                  >
                    {ORDER_STATUS_META[tracked.status].label}
                  </span>
                  <button
                    type="button"
                    onClick={() => void performLookup(tracked.id)}
                    className="inline-flex items-center gap-1 text-[11px] text-[#D9B372] hover:text-[#E8CE9A] cursor-pointer"
                  >
                    <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                    <span>تحديث</span>
                  </button>
                </div>
              </div>

              {tracked.status === 'cancelled' ? (
                <div className="rounded-2xl bg-[#B82520]/20 border border-[#FF948A]/35 p-4 flex items-center gap-3 text-xs text-[#FFABA3]">
                  <XCircle className="w-5 h-5 shrink-0" />
                  <span>تم إلغاء هذا الطلب. تواصل مع المطعم لأي استفسار.</span>
                </div>
              ) : (
                <div className="rounded-2xl glass-panel p-4">
                  <div className="grid grid-cols-4 gap-1 text-center">
                    {STEPS.map((step, idx) => {
                      const done = idx <= activeStepIndex;
                      const current = idx === activeStepIndex;
                      return (
                        <div key={step.key} className="flex flex-col items-center gap-1.5">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all ${
                              done
                                ? current
                                  ? 'bg-[#D9B372] border-[#E8CE9A] text-[#240608] scale-105'
                                  : 'bg-[#1B8A4E]/30 border-[#6CE0A0]/60 text-[#6CE0A0]'
                                : 'bg-white/[0.05] border-white/[0.12] text-[#A98F89]'
                            }`}
                          >
                            {step.icon}
                          </div>
                          <span
                            className={`text-[10px] font-semibold leading-tight ${
                              done ? 'text-[#FAF3EC]' : 'text-[#A98F89]'
                            }`}
                          >
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="rounded-2xl bg-black/25 border border-white/[0.08] p-3.5 space-y-2 text-xs">
                {tracked.items.map((item, idx) => (
                  <div key={`${item.productId}-${idx}`} className="flex justify-between gap-2">
                    <span className="text-[#FAF3EC]">
                      {item.quantity}× {item.name}
                    </span>
                    <span className="text-[#E8CE9A] tabular-nums">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
                <div className="pt-2 border-t border-white/[0.08] flex justify-between text-[11px] text-[#C9B3AE]">
                  <span>طريقة الدفع</span>
                  <span className="text-[#FAF3EC]">{paymentLabel(tracked.paymentMethod)}</span>
                </div>
                <div className="flex justify-between font-bold text-sm text-[#E8CE9A]">
                  <span>الإجمالي</span>
                  <span className="tabular-nums">{formatCurrency(tracked.total)}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
