import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BellOff,
  Edit3,
  LogOut,
  MessageCircle,
  Phone,
  Printer,
  RefreshCw,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import {
  AuthSession,
  ORDER_STATUS_META,
  Order,
  OrderStatus,
  StoreSettings,
  extractGuestCountLabel,
  getFulfillmentLabel,
} from '../types';
import {
  formatArabicDate,
  formatCurrency,
  formatWhatsAppUrl,
  playNewOrderChime,
  unlockOrderAudio,
} from '../lib/storage';
import { ReceiptPrintModal } from './ReceiptPrintModal';

interface StaffPortalProps {
  session: AuthSession;
  orders: Order[];
  storeSettings: StoreSettings;
  soundEnabled: boolean;
  isRefreshing: boolean;
  onToggleSound: () => void;
  onRefresh: () => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onUpdateOrderDetails: (
    orderId: string,
    patch: Partial<Pick<Order, 'phone' | 'city' | 'address' | 'notes' | 'status'>>
  ) => void;
  onBackToAdmin?: () => void;
  onLogout: () => void;
}

const QUICK_FLOW: { status: OrderStatus; label: string }[] = [
  { status: 'pending', label: 'طلب جديد' },
  { status: 'preparing', label: 'قيد التحضير' },
  { status: 'shipped', label: 'في الطريق' },
  { status: 'completed', label: 'تم التوصيل' },
  { status: 'cancelled', label: 'ملغي' },
];

export const StaffPortal: React.FC<StaffPortalProps> = ({
  session,
  orders,
  storeSettings,
  soundEnabled,
  isRefreshing,
  onToggleSound,
  onRefresh,
  onUpdateOrderStatus,
  onUpdateOrderDetails,
  onBackToAdmin,
  onLogout,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [printingOrder, setPrintingOrder] = useState<Order | null>(null);

  const [draftPhone, setDraftPhone] = useState('');
  const [draftCity, setDraftCity] = useState('');
  const [draftAddress, setDraftAddress] = useState('');
  const [draftNotes, setDraftNotes] = useState('');
  const [draftStatus, setDraftStatus] = useState<OrderStatus>('pending');

  const stats = useMemo(() => {
    return {
      total: orders.length,
      pending: orders.filter((o) => o.status === 'pending').length,
      preparing: orders.filter((o) => o.status === 'preparing').length,
      shipped: orders.filter((o) => o.status === 'shipped').length,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.id.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.phone.includes(q) ||
        order.city.toLowerCase().includes(q)
      );
    });
  }, [orders, searchTerm, statusFilter]);

  const openEditModal = (order: Order) => {
    setEditingOrder(order);
    setDraftPhone(order.phone);
    setDraftCity(order.city);
    setDraftAddress(order.address);
    setDraftNotes(order.notes || '');
    setDraftStatus(order.status);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    onUpdateOrderDetails(editingOrder.id, {
      phone: draftPhone.trim() || editingOrder.phone,
      city: draftCity.trim() || editingOrder.city,
      address: draftAddress.trim() || editingOrder.address,
      notes: draftNotes.trim(),
      status: draftStatus,
    });
    setEditingOrder(null);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20 min-h-[calc(100vh-140px)]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            {session.role === 'admin' && onBackToAdmin && (
              <button
                type="button"
                onClick={onBackToAdmin}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#D9B372] hover:text-[#E8CE9A] cursor-pointer"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                <span>العودة للوحة التحكم</span>
              </button>
            )}
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#D9B372]/15 text-[#E8CE9A] border border-[#D9B372]/35">
              استقبال الطلبات — {session.fullName}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#FAF3EC]">
            الطلبات الواردة — <span className="text-[#D9B372]">{storeSettings.storeName}</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#C9B3AE] mt-1">
            تحديث تلقائي كل 15 ثانية لمتابعة الطلبات وتعديل حالتها وملاحظاتها فقط.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              unlockOrderAudio();
              onToggleSound();
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
              soundEnabled
                ? 'bg-[#D9B372]/20 border-[#D9B372]/50 text-[#E8CE9A]'
                : 'bg-white/[0.05] border-white/[0.1] text-[#C9B3AE]'
            }`}
          >
            {soundEnabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
            <span>{soundEnabled ? 'التنبيه مفعّل' : 'التنبيه صامت'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              unlockOrderAudio();
              playNewOrderChime();
            }}
            title="تجربة صوت الجرس"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/[0.06] border border-[#D9B372]/35 hover:bg-[#D9B372]/20 text-xs font-semibold text-[#E8CE9A] cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>تجربة الجرس</span>
          </button>

          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.06] border border-white/[0.1] hover:bg-white/[0.12] text-xs font-semibold text-[#FAF3EC] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>تحديث</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#B82520]/20 border border-[#FF948A]/35 hover:bg-[#B82520]/35 text-xs font-semibold text-[#FFABA3] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>خروج</span>
          </button>
        </div>
      </div>

      {/* Live Queue Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 my-6">
        <div className="rounded-2xl glass-panel p-4">
          <p className="text-[11px] text-[#C9B3AE] mb-1">إجمالي الطلبات</p>
          <p className="text-2xl font-bold text-[#FAF3EC] tabular-nums">{stats.total}</p>
        </div>
        <div className="rounded-2xl glass-panel p-4 border-[#D9B372]/30">
          <p className="text-[11px] text-[#E8CE9A] mb-1">طلبات جديدة</p>
          <p className="text-2xl font-bold text-[#E8CE9A] tabular-nums">{stats.pending}</p>
        </div>
        <div className="rounded-2xl glass-panel p-4">
          <p className="text-[11px] text-[#7AD0FF] mb-1">قيد التحضير</p>
          <p className="text-2xl font-bold text-[#7AD0FF] tabular-nums">{stats.preparing}</p>
        </div>
        <div className="rounded-2xl glass-panel p-4">
          <p className="text-[11px] text-[#CEBBFF] mb-1">في الطريق</p>
          <p className="text-2xl font-bold text-[#CEBBFF] tabular-nums">{stats.shipped}</p>
        </div>
      </div>

      {/* Search & Status Filters */}
      <div className="flex flex-col md:flex-row gap-3 justify-between mb-5">
        <div className="relative w-full md:max-w-sm">
          <Search className="w-4 h-4 text-[#A98F89] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ابحث برقم الطلب أو الاسم أو الجوال..."
            className="w-full pr-10 pl-4 py-2.5 rounded-full bg-[#2A0B0E] border border-white/[0.1] text-sm text-[#FAF3EC] placeholder:text-[#A98F89] focus:outline-none focus:border-[#D9B372]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar">
          {(['all', 'pending', 'preparing', 'shipped', 'completed', 'cancelled'] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer border transition-colors ${
                  statusFilter === st
                    ? 'bg-[#D9B372]/20 border-[#D9B372] text-[#E8CE9A]'
                    : 'bg-white/[0.04] border-white/[0.08] text-[#C9B3AE] hover:text-white'
                }`}
              >
                {st === 'all' ? 'الكل' : ORDER_STATUS_META[st].label}
              </button>
            )
          )}
        </div>
      </div>

      {/* Order Cards Grid */}
      {filteredOrders.length === 0 ? (
        <div className="rounded-3xl glass-panel py-16 text-center text-sm text-[#C9B3AE]">
          لا توجد طلبات مطابقة حالياً.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredOrders.map((order) => {
            const meta = ORDER_STATUS_META[order.status];
            const waText = `مرحباً ${order.customerName}، معك ${storeSettings.storeName} بخصوص طلبك رقم ${order.id} (الإجمالي: ${formatCurrency(order.total)}).`;
            return (
              <article
                key={order.id}
                className={`rounded-3xl glass-panel p-5 space-y-4 ${
                  order.status === 'pending' ? 'border-[#D9B372]/50' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#C9B3AE]">طلب رقم</span>
                      <span className="text-2xl font-bold text-[#E8CE9A] tabular-nums" dir="ltr">
                        {order.id}
                      </span>
                    </div>
                    <p className="text-xs text-[#A98F89] mt-0.5">{formatArabicDate(order.createdAt)}</p>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold border ${meta.bgClass} ${meta.textClass} ${meta.borderClass}`}
                  >
                    {meta.label}
                  </span>
                </div>

                {/* Customer Info */}
                <div className="rounded-2xl bg-black/25 border border-white/[0.06] p-3.5 text-sm space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#FAF3EC]">{order.customerName}</span>
                    <span className="text-xs text-[#E8CE9A] tabular-nums" dir="ltr">
                      {order.phone}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#D9B372]/18 border border-[#D9B372]/40 text-[#E8CE9A]">
                      {getFulfillmentLabel(order.paymentMethod)}
                      {extractGuestCountLabel(order) && ` · ${extractGuestCountLabel(order)}`}
                    </span>
                    <span className="text-xs text-[#C9B3AE] text-left truncate">
                      {order.paymentMethod === 'dine_in' || order.paymentMethod === 'takeaway'
                        ? order.address
                        : `${order.city} — ${order.address}`}
                    </span>
                  </div>
                  {order.notes && (
                    <p className="text-xs text-[#E8CE9A] pt-1 border-t border-white/[0.06]">
                      ملاحظات: {order.notes}
                    </p>
                  )}
                </div>

                {/* Items */}
                <div className="space-y-1.5 text-xs">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${order.id}-${item.productId}-${idx}`}
                      className="flex items-start justify-between gap-2"
                    >
                      <span className="text-[#FAF3EC]">
                        {item.quantity}× {item.name}{' '}
                        <span className="text-[#C9B3AE]">
                          ({item.sizeLabel}
                          {item.addons.length ? ` + ${item.addons.join('، ')}` : ''})
                        </span>
                      </span>
                      <span className="font-semibold text-[#E8CE9A] tabular-nums whitespace-nowrap">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between pt-2 border-t border-white/[0.08] text-sm font-bold">
                    <span className="text-[#FAF3EC]">الإجمالي</span>
                    <span className="text-[#D9B372] tabular-nums">{formatCurrency(order.total)}</span>
                  </div>
                </div>

                {/* Quick status switch */}
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_FLOW.map((step) => (
                    <button
                      key={step.status}
                      type="button"
                      onClick={() => onUpdateOrderStatus(order.id, step.status)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors ${
                        order.status === step.status
                          ? 'bg-[#D9B372]/25 border-[#D9B372] text-[#FAF3EC]'
                          : 'bg-white/[0.04] border-white/[0.09] text-[#C9B3AE] hover:text-white'
                      }`}
                    >
                      {step.label}
                    </button>
                  ))}
                </div>

                {/* Action Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(order)}
                    className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/[0.07] hover:bg-white/[0.14] text-xs font-semibold text-[#FAF3EC] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-[#D9B372]" />
                    <span>تعديل</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrintingOrder(order)}
                    className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/[0.07] hover:bg-white/[0.14] text-xs font-semibold text-[#FAF3EC] cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-[#E8CE9A]" />
                    <span>طباعة</span>
                  </button>
                  <a
                    href={`tel:${order.phone}`}
                    className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#2C82B5]/22 border border-[#7AD0FF]/30 text-xs font-semibold text-[#B4E4FF]"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>اتصال</span>
                  </a>
                  <a
                    href={formatWhatsAppUrl(order.phone, waText)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#1B8A4E]/25 border border-[#6CE0A0]/35 text-xs font-semibold text-[#B4F5CE]"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>واتساب</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Edit Order Modal */}
      {editingOrder && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[75] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={() => setEditingOrder(null)}
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl glass-panel p-6 space-y-4 anim-fade-up"
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div>
                <p className="text-[11px] text-[#C9B3AE]">تعديل الطلب</p>
                <h3 className="text-2xl font-bold text-[#D9B372] tabular-nums" dir="ltr">
                  {editingOrder.id}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                aria-label="إغلاق"
                className="w-9 h-9 rounded-full bg-white/[0.08] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs text-[#E6D6CF] mb-1">الحالة</label>
              <select
                value={draftStatus}
                onChange={(e) => setDraftStatus(e.target.value as OrderStatus)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#2A0B0E] border border-white/[0.12] text-sm text-white focus:outline-none focus:border-[#D9B372]"
              >
                {(Object.keys(ORDER_STATUS_META) as OrderStatus[]).map((st) => (
                  <option key={st} value={st} className="bg-[#23080B]">
                    {ORDER_STATUS_META[st].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">الجوال</label>
                <input
                  dir="ltr"
                  value={draftPhone}
                  onChange={(e) => setDraftPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#2A0B0E] border border-white/[0.12] text-sm text-right text-white tabular-nums focus:outline-none focus:border-[#D9B372]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">المدينة</label>
                <input
                  value={draftCity}
                  onChange={(e) => setDraftCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#2A0B0E] border border-white/[0.12] text-sm text-white focus:outline-none focus:border-[#D9B372]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#E6D6CF] mb-1">العنوان</label>
              <input
                value={draftAddress}
                onChange={(e) => setDraftAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#2A0B0E] border border-white/[0.12] text-sm text-white focus:outline-none focus:border-[#D9B372]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#E6D6CF] mb-1">ملاحظات الاستاف / العميل</label>
              <textarea
                rows={3}
                value={draftNotes}
                onChange={(e) => setDraftNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#2A0B0E] border border-white/[0.12] text-sm text-white resize-none focus:outline-none focus:border-[#D9B372]"
              />
            </div>

            <button
              type="submit"
              className="btn-brand-glow w-full py-3 rounded-full text-sm font-bold text-white cursor-pointer"
            >
              حفظ التعديلات
            </button>
          </form>
        </div>
      )}

      <ReceiptPrintModal
        order={printingOrder}
        storeSettings={storeSettings}
        onClose={() => setPrintingOrder(null)}
      />
    </section>
  );
};
