export type CategoryIconKey =
  | 'grills'
  | 'meals'
  | 'plates'
  | 'tajines'
  | 'sandwiches'
  | 'soups'
  | 'trays'
  | 'chicken'
  | 'pigeon'
  | 'kawarea'
  | 'waraq';

export type ProductCategory = 'all' | CategoryIconKey | (string & {});

export type SizeOption = string;

export interface AddonOption {
  id: string;
  label: string;
  price: number;
}

export interface CategoryItem {
  id: string;
  label: string;
  iconKey: CategoryIconKey;
  iconImage?: string; // Optional custom URL or uploaded image
}

export interface QuantityOption {
  id: string;
  label: string;
  extra: number; // EGP adjustment relative to base product price (can be +, 0, or -)
}

export interface InlinePromoConfig {
  enabled: boolean;
  kicker: string;
  title: string;
  subtitle: string;
  ctaText: string;
  image: string;
  linkedProductId?: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  authorName: string;
  rating: number; // 1..5
  comment: string;
  createdAt: string;
}

export interface BannerSlide {
  id: string;
  kicker: string;
  title: string;
  highlight: string;
  subtitle: string;
  badgeText: string;
  ctaText: string;
  image: string;
  linkedProductId?: string;
}

export interface StoreSettings {
  storeName: string;
  logoImage: string; // URL or dataURL uploaded from admin
  googleReviewUrl: string; // External Google Reviews link
  whatsappNumber: string; // Shown under the store name in the top bar
  workingHoursEnabled: boolean; // Toggle automatic open/close check
  openingTime: string; // 24h HH:MM format (e.g. "12:00")
  closingTime: string; // 24h HH:MM format (e.g. "02:00")
  closedMessage: string; // Shown to customers outside working hours
  freeShippingThreshold: number; // Order subtotal needed for free delivery (0 disables free shipping promo)
  shippingFee: number; // Standard delivery fee in EGP (0 makes delivery free for all orders)
}

export interface Product {
  id: string;
  name: string;
  category: string;
  categoryLabel: string;
  price: number;
  unit: string;
  description: string;
  ingredients: string;
  image?: string;
  inStock: boolean;
  isSpicy?: boolean;
  isPopular?: boolean;
  isDrinkIllustration?: boolean;
  discountPercent?: number;
  showQuantityOptions?: boolean;
  availableAddons: AddonOption[];
}

export interface CartItem {
  cartKey: string;
  product: Product;
  selectedSize: SizeOption;
  sizeLabel: string;
  selectedAddons: AddonOption[];
  unitPrice: number;
  quantity: number;
}

export type OrderStatus = 'pending' | 'preparing' | 'shipped' | 'completed' | 'cancelled';

export type FulfillmentMethod = 'dine_in' | 'takeaway' | 'delivery';

export const FULFILLMENT_META: Record<
  FulfillmentMethod,
  { label: string; shortLabel: string; description: string }
> = {
  dine_in: {
    label: 'من المحل',
    shortLabel: 'من المحل',
    description: 'استلام الطلب من المحل',
  },
  takeaway: {
    label: 'سفره',
    shortLabel: 'سفره',
    description: 'تجهيز سفرة في المحل',
  },
  delivery: {
    label: 'توصيل',
    shortLabel: 'توصيل',
    description: 'توصيل الطلب إلى عنوانك',
  },
};

export function formatGuestCount(count: number): string {
  const n = Math.max(1, Math.min(50, Math.round(count)));
  if (n === 1) return 'فرد واحد';
  if (n === 2) return 'فردين';
  if (n <= 10) return `${n} أفراد`;
  return `${n} فرداً`;
}

export function extractGuestCountLabel(order?: {
  paymentMethod?: string;
  address?: string;
  city?: string;
}): string | null {
  if (!order) return null;
  if (order.paymentMethod !== 'takeaway') return null;
  const raw = (order.address || order.city || '').trim();
  const match = raw.match(/عدد الأفراد:\s*(.+)$/);
  if (match && match[1]) return match[1].trim();
  if (raw.includes('فرد')) return raw;
  return null;
}

export function getFulfillmentLabel(method?: string): string {
  if (method === 'dine_in') return FULFILLMENT_META.dine_in.label;
  if (method === 'takeaway') return FULFILLMENT_META.takeaway.label;
  if (method === 'delivery') return FULFILLMENT_META.delivery.label;
  if (method === 'cod') return 'توصيل';
  if (method === 'instapay') return 'إنستا باي (طلب سابق)';
  if (method === 'vodafone_cash') return 'فودافون كاش (طلب سابق)';
  if (method === 'bank_transfer') return 'تحويل بنكي (طلب سابق)';
  return FULFILLMENT_META.delivery.label;
}

export type PaymentMethod = string;

export type PaymentIconKey = 'cashier' | 'instapay' | 'bank' | 'vodafone' | 'card';

export interface PaymentMethodConfig {
  id: string;
  label: string;
  iconKey: PaymentIconKey;
  accountInfo: string;
  accountHolder?: string;
  instructions?: string;
  enabled: boolean;
}

export interface TrackedOrder {
  id: string;
  status: OrderStatus;
  paymentMethod: string;
  items: OrderItemSummary[];
  subtotal: number;
  shippingFee: number;
  total: number;
  createdAt: string;
}

export interface OrderItemSummary {
  productId: string;
  name: string;
  sizeLabel: string;
  addons: string[];
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  items: OrderItemSummary[];
  subtotal: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export type ActiveRoute = 'store' | 'offers' | 'favorites' | 'admin' | 'staff';

export type StaffRole = 'admin' | 'staff';

export interface StaffMember {
  id: string;
  userId?: string;
  fullName: string;
  email: string;
  role: StaffRole;
  isActive: boolean;
  createdAt: string;
}

export interface AuthSession {
  accessToken: string;
  userId: string;
  email: string;
  fullName: string;
  role: StaffRole;
  isActive: boolean;
  staffTableReady: boolean;
}

export const CATEGORY_LABELS: Record<string, string> = {
  all: 'الكل',
  grills: 'المشويات',
  meals: 'الوجبات',
  plates: 'الأطباق',
  tajines: 'الطواجن',
  sandwiches: 'السندوشات',
  soups: 'الشورب والسلطات',
  trays: 'الصواني',
  chicken: 'الفراخ',
  pigeon: 'الحمام والموزة',
  kawarea: 'الكوارع',
  waraq: 'ركن الورق',
};

export const SIZE_META: Record<string, { label: string; extra: number }> = {
  kilo: { label: 'كيلو', extra: 260 },
  half: { label: 'نصف كيلو', extra: 120 },
  quarter: { label: 'ربع كيلو', extra: 0 },
  eighth: { label: '1/8 كيلو', extra: -45 },
};

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; textClass: string; bgClass: string; borderClass: string }
> = {
  pending: {
    label: 'طلب جديد',
    textClass: 'text-[#E8CE9A]',
    bgClass: 'bg-[#D9B372]/15',
    borderClass: 'border-[#D9B372]/45',
  },
  preparing: {
    label: 'قيد التحضير',
    textClass: 'text-[#7AD0FF]',
    bgClass: 'bg-[#2C82B5]/22',
    borderClass: 'border-[#7AD0FF]/35',
  },
  shipped: {
    label: 'في الطريق',
    textClass: 'text-[#CEBBFF]',
    bgClass: 'bg-[#7A54CC]/22',
    borderClass: 'border-[#CEBBFF]/35',
  },
  completed: {
    label: 'تم التوصيل',
    textClass: 'text-[#6CE0A0]',
    bgClass: 'bg-[#1B8A4E]/22',
    borderClass: 'border-[#6CE0A0]/35',
  },
  cancelled: {
    label: 'ملغي',
    textClass: 'text-[#FF948A]',
    bgClass: 'bg-[#B82520]/28',
    borderClass: 'border-[#FF948A]/40',
  },
};

export const FREE_SHIPPING_THRESHOLD = 500;
export const FLAT_SHIPPING_FEE = 35;
