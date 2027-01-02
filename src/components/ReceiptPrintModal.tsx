import React from 'react';
import { Printer, X } from 'lucide-react';
import {
  ORDER_STATUS_META,
  Order,
  StoreSettings,
  extractGuestCountLabel,
  getFulfillmentLabel,
} from '../types';
import { formatArabicDate, formatCurrency } from '../lib/storage';

interface ReceiptPrintModalProps {
  order: Order | null;
  storeSettings: StoreSettings;
  onClose: () => void;
}

export const ReceiptPrintModal: React.FC<ReceiptPrintModalProps> = ({
  order,
  storeSettings,
  onClose,
}) => {
  if (!order) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="طباعة فاتورة الطلب"
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm hs-print-overlay"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-3xl bg-[#FAF3EC] text-[#1A0709] shadow-2xl overflow-hidden hs-print-sheet anim-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal controls (hidden on print) */}
        <div className="flex items-center justify-between px-5 py-3 bg-[#26090B] text-[#FAF3EC] hs-no-print">
          <span className="text-xs font-bold">معاينة الفاتورة</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full btn-brand-glow text-xs font-semibold text-white cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>طباعة</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable receipt content */}
        <div className="p-6 text-right space-y-4">
          <div className="text-center border-b border-dashed border-[#7A1818]/30 pb-4">
            <h2 className="font-brand text-3xl font-bold text-[#7A1818]">{storeSettings.storeName}</h2>
            <p className="text-xs text-[#6B4E4A] mt-1">فاتورة تجهيز وتوصيل</p>
            <div className="mt-3 inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-[#7A1818]/10 border border-[#7A1818]/25">
              <span className="text-xs font-semibold text-[#6B4E4A]">رقم الطلب</span>
              <span className="text-2xl font-bold text-[#7A1818] tabular-nums" dir="ltr">
                {order.id}
              </span>
            </div>
            <p className="text-[11px] text-[#6B4E4A] mt-2">{formatArabicDate(order.createdAt)}</p>
          </div>

          <div className="space-y-1.5 text-xs border-b border-dashed border-[#7A1818]/30 pb-3.5">
            <div className="flex justify-between gap-2">
              <span className="text-[#6B4E4A]">العميل:</span>
              <strong className="text-[#1A0709]">{order.customerName}</strong>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#6B4E4A]">الجوال:</span>
              <strong className="tabular-nums text-[#1A0709]" dir="ltr">
                {order.phone}
              </strong>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#6B4E4A]">الاستلام:</span>
              <span className="font-bold text-[#1A0709]">{getFulfillmentLabel(order.paymentMethod)}</span>
            </div>
            {extractGuestCountLabel(order) && (
              <div className="flex justify-between gap-2">
                <span className="text-[#6B4E4A]">عدد الأفراد:</span>
                <strong className="text-[#7A1818]">{extractGuestCountLabel(order)}</strong>
              </div>
            )}
            {(order.paymentMethod === 'delivery' || order.paymentMethod === 'cod') && (
              <div className="flex justify-between gap-2">
                <span className="text-[#6B4E4A]">العنوان:</span>
                <span className="text-left text-[#1A0709]">
                  {order.city} — {order.address}
                </span>
              </div>
            )}
            <div className="flex justify-between gap-2">
              <span className="text-[#6B4E4A]">الحالة:</span>
              <span className="font-bold text-[#7A1818]">{ORDER_STATUS_META[order.status].label}</span>
            </div>
          </div>

          <div className="space-y-2.5 border-b border-dashed border-[#7A1818]/30 pb-3.5 text-xs">
            {order.items.map((item, idx) => (
              <div key={`${item.productId}-${idx}`} className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-[#1A0709]">
                    {item.quantity}× {item.name}
                  </p>
                  <p className="text-[11px] text-[#6B4E4A]">
                    {item.sizeLabel}
                    {item.addons.length > 0 ? ` + ${item.addons.join('، ')}` : ''}
                  </p>
                </div>
                <span className="font-bold tabular-nums whitespace-nowrap">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {order.notes && (
            <div className="rounded-xl bg-[#7A1818]/8 p-2.5 text-xs">
              <span className="font-bold text-[#7A1818]">ملاحظات: </span>
              <span>{order.notes}</span>
            </div>
          )}

          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-[#6B4E4A]">
              <span>المجموع الفرعي</span>
              <span className="tabular-nums">{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#6B4E4A]">
              <span>التوصيل</span>
              <span className="tabular-nums">
                {order.shippingFee === 0 ? 'مجاني' : formatCurrency(order.shippingFee)}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-[#7A1818] pt-2 border-t border-[#7A1818]/25">
              <span>الإجمالي المطلوب</span>
              <span className="tabular-nums">{formatCurrency(order.total)}</span>
            </div>
          </div>

          <p className="text-center text-[11px] text-[#6B4E4A] pt-1">شكراً لاختياركم {storeSettings.storeName}</p>
        </div>
      </div>
    </div>
  );
};
