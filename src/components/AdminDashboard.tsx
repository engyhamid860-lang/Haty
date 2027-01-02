import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BellOff,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileCode2,
  ImagePlus,
  LogOut,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Printer,
  RefreshCw,
  Search,
  Trash2,
  UserCheck,
  UserPlus,
  UserX,
  Users,
  Volume2,
  Wallet,
  X,
} from 'lucide-react';
import {
  AuthSession,
  BannerSlide,
  CATEGORY_LABELS,
  CategoryIconKey,
  CategoryItem,
  InlinePromoConfig,
  ORDER_STATUS_META,
  Order,
  OrderStatus,
  PaymentIconKey,
  PaymentMethodConfig,
  Product,
  ProductCategory,
  QuantityOption,
  StaffMember,
  StoreSettings,
} from '../types';
import {
  exportOrdersToCsv,
  formatArabicDate,
  formatCurrency,
  formatTimeArabic12h,
  formatWhatsAppUrl,
  isStoreOpenNow,
  normalizeAssetUrl,
  playNewOrderChime,
  unlockOrderAudio,
} from '../lib/storage';
import { DEFAULT_STORE_SETTINGS } from '../data/catalog';
import { AnimatedFlameIcon, CategoryFoodSvg, GoogleGIcon } from './AnimatedIcons';
import { ReceiptPrintModal } from './ReceiptPrintModal';
import { PaymentMethodIcon } from './PaymentMethodIcon';

interface AdminDashboardProps {
  session: AuthSession;
  orders: Order[];
  products: Product[];
  banners: BannerSlide[];
  categories: CategoryItem[];
  quantityOptions: QuantityOption[];
  inlinePromo: InlinePromoConfig;
  storeSettings: StoreSettings;
  staffAccounts: StaffMember[];
  staffTableReady: boolean;
  soundEnabled: boolean;
  isRefreshing: boolean;
  onToggleSound: () => void;
  onRefreshOrders: () => void;
  onOpenStaffPortal: () => void;
  onCreateStaff: (payload: {
    fullName: string;
    email: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string; notice?: string }>;
  onToggleStaffActive: (id: string, nextActive: boolean) => void;
  onDeleteStaff: (id: string) => void;
  onLogout: () => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onDeleteOrder: (orderId: string) => void;
  onAddProduct: (product: Omit<Product, 'id'>) => void;
  onUpdateProduct: (product: Product) => void;
  onToggleProductStock: (productId: string) => void;
  onToggleProductQuantityOptions: (productId: string) => void;
  onDeleteProduct: (productId: string) => void;
  onSaveBanners: (banners: BannerSlide[]) => void;
  onSaveCategories: (categories: CategoryItem[]) => void;
  onSaveQuantityOptions: (options: QuantityOption[]) => void;
  paymentMethods: PaymentMethodConfig[];
  onSavePaymentMethods: (methods: PaymentMethodConfig[]) => void;
  onSaveInlinePromo: (promo: InlinePromoConfig) => void;
  onSaveStoreSettings: (settings: StoreSettings) => void;
  onBackToStore: () => void;
}

type AdminTab = 'orders' | 'staff' | 'payments' | 'banners' | 'categories' | 'quantities' | 'settings' | 'products' | 'files';

const PAYMENT_ICON_OPTIONS: { key: PaymentIconKey; label: string }[] = [
  { key: 'cashier', label: 'الكاشير' },
  { key: 'instapay', label: 'إنستا باي' },
  { key: 'bank', label: 'حساب بنكي' },
  { key: 'vodafone', label: 'فودافون كاش' },
  { key: 'card', label: 'بطاقة بنكية' },
];

const ICON_PRESETS: { key: CategoryIconKey; label: string }[] = [
  { key: 'grills', label: 'المشويات' },
  { key: 'meals', label: 'الوجبات' },
  { key: 'plates', label: 'الأطباق' },
  { key: 'tajines', label: 'الطواجن' },
  { key: 'sandwiches', label: 'السندوشات' },
  { key: 'soups', label: 'الشورب والسلطات' },
  { key: 'trays', label: 'الصواني' },
  { key: 'chicken', label: 'الفراخ' },
  { key: 'pigeon', label: 'الحمام والموزة' },
  { key: 'kawarea', label: 'الكوارع' },
  { key: 'waraq', label: 'ركن الورق' },
];

const STANDALONE_FILES = [
  {
    name: 'index.html',
    role: 'واجهة المتجر بالشريط الشفاف والأيقونات ثلاثية الأبعاد والبنر النظيف',
    href: '/standalone/index.html',
  },
  {
    name: 'style.css',
    role: 'تصميم العنابي الملكي مع العاجي والذهبي الشامبانيا والأنيميشن',
    href: '/standalone/style.css',
  },
  {
    name: 'app.js',
    role: 'منطق الجنيه المصري وحالة تم الاختيار والبنر المتحرك ورابط تقييمات جوجل',
    href: '/standalone/app.js',
  },
  {
    name: 'admin.html',
    role: 'لوحة التحكم لإدارة الطلبات والبنرات وشعار المحل ورابط تقييمات جوجل',
    href: '/standalone/admin.html',
  },
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  session,
  orders,
  products,
  banners,
  categories,
  quantityOptions,
  inlinePromo,
  storeSettings,
  staffAccounts,
  staffTableReady,
  soundEnabled,
  isRefreshing,
  onToggleSound,
  onRefreshOrders,
  onOpenStaffPortal,
  onCreateStaff,
  onToggleStaffActive,
  onDeleteStaff,
  onLogout,
  onUpdateOrderStatus,
  onDeleteOrder,
  onAddProduct,
  onUpdateProduct,
  onToggleProductStock,
  onToggleProductQuantityOptions,
  onDeleteProduct,
  onSaveBanners,
  onSaveCategories,
  onSaveQuantityOptions,
  paymentMethods,
  onSavePaymentMethods,
  onSaveInlinePromo,
  onSaveStoreSettings,
  onBackToStore,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [printingOrder, setPrintingOrder] = useState<Order | null>(null);
  const [showAddProduct, setShowAddProduct] = useState(false);

  // Payment method creation state
  const [newPayLabel, setNewPayLabel] = useState('');
  const [newPayIcon, setNewPayIcon] = useState<PaymentIconKey>('vodafone');
  const [newPayAccount, setNewPayAccount] = useState('');
  const [newPayHolder, setNewPayHolder] = useState('');
  const [newPayInstructions, setNewPayInstructions] = useState('');
  const [newShowQtyOptions, setNewShowQtyOptions] = useState(true);

  // Staff creation state
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffSaving, setStaffSaving] = useState(false);
  const [staffFeedback, setStaffFeedback] = useState<{ type: 'error' | 'ok'; text: string } | null>(null);
  const [copiedStaffLink, setCopiedStaffLink] = useState<string | null>(null);

  const staffPortalUrl =
    typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}#staff` : '#staff';

  const handleCopyStaffLink = async (key: string) => {
    try {
      await navigator.clipboard.writeText(staffPortalUrl);
      setCopiedStaffLink(key);
      window.setTimeout(() => setCopiedStaffLink(null), 2000);
    } catch {
      setCopiedStaffLink(null);
    }
  };

  const handleCreateStaffSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStaffFeedback(null);
    if (staffName.trim().length < 2) {
      setStaffFeedback({ type: 'error', text: 'يرجى إدخال اسم الموظف.' });
      return;
    }
    if (!staffEmail.trim().includes('@')) {
      setStaffFeedback({ type: 'error', text: 'يرجى إدخال بريد إلكتروني صحيح (Gmail).' });
      return;
    }
    if (staffPassword.length < 8) {
      setStaffFeedback({ type: 'error', text: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل.' });
      return;
    }
    setStaffSaving(true);
    try {
      const res = await onCreateStaff({
        fullName: staffName.trim(),
        email: staffEmail.trim().toLowerCase(),
        password: staffPassword,
      });
      if (!res.ok) {
        setStaffFeedback({ type: 'error', text: res.error || 'تعذر إضافة الموظف.' });
        return;
      }
      setStaffName('');
      setStaffEmail('');
      setStaffPassword('');
      setStaffFeedback({
        type: 'ok',
        text: res.notice || 'تم إضافة حساب الاستاف بنجاح! يمكنك الآن نسخ الرابط وإرساله له.',
      });
    } finally {
      setStaffSaving(false);
    }
  };

  // Store settings draft state
  const [draftStoreName, setDraftStoreName] = useState(storeSettings.storeName);
  const [draftLogo, setDraftLogo] = useState(storeSettings.logoImage);
  const [draftGoogleReviewUrl, setDraftGoogleReviewUrl] = useState(storeSettings.googleReviewUrl);
  const [draftWhatsappNumber, setDraftWhatsappNumber] = useState(storeSettings.whatsappNumber);
  const [draftWorkingHoursEnabled, setDraftWorkingHoursEnabled] = useState(
    storeSettings.workingHoursEnabled
  );
  const [draftOpeningTime, setDraftOpeningTime] = useState(storeSettings.openingTime);
  const [draftClosingTime, setDraftClosingTime] = useState(storeSettings.closingTime);
  const [draftClosedMessage, setDraftClosedMessage] = useState(storeSettings.closedMessage);
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Inline promo banner draft state
  const [draftPromo, setDraftPromo] = useState<InlinePromoConfig>(inlinePromo);
  const [promoSaved, setPromoSaved] = useState(false);

  // Category creation state
  const [newCatLabel, setNewCatLabel] = useState('');
  const [newCatIconKey, setNewCatIconKey] = useState<CategoryIconKey>('grills');
  const [newCatImage, setNewCatImage] = useState('');

  // Quantity options creation state
  const [newQtyLabel, setNewQtyLabel] = useState('');
  const [newQtyExtra, setNewQtyExtra] = useState('0');

  // Banner editing state
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [bnKicker, setBnKicker] = useState('');
  const [bnTitle, setBnTitle] = useState('');
  const [bnHighlight, setBnHighlight] = useState('');
  const [bnSubtitle, setBnSubtitle] = useState('');
  const [bnBadge, setBnBadge] = useState('');
  const [bnCta, setBnCta] = useState('اطلب الآن');
  const [bnImage, setBnImage] = useState('');
  const [bnLinkedProduct, setBnLinkedProduct] = useState('');
  const [showBannerForm, setShowBannerForm] = useState(false);

  useEffect(() => {
    setDraftLogo(storeSettings.logoImage);
  }, [storeSettings.logoImage]);

  // Add / Edit product form state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<string>('grills');
  const [newPrice, setNewPrice] = useState('');
  const [newUnit, setNewUnit] = useState('وجبة');
  const [newDescription, setNewDescription] = useState('');
  const [newIngredients, setNewIngredients] = useState('');
  const [newImage, setNewImage] = useState('');
  const [newDiscount, setNewDiscount] = useState('');
  const [newSpicy, setNewSpicy] = useState(false);
  const [newPopular, setNewPopular] = useState(true);
  const [newInStock, setNewInStock] = useState(true);

  const metrics = useMemo(() => {
    const totalSales = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.total, 0);
    return {
      totalOrders: orders.length,
      totalSales,
      pendingCount: orders.filter((o) => o.status === 'pending').length,
      productsCount: products.length,
    };
  }, [orders, products]);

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

  const readImageAsDataUrl = (
    file: File,
    onDone: (dataUrl: string) => void,
    options?: { maxSize?: number; quality?: number }
  ) => {
    if (!file.type.startsWith('image/')) return;
    const maxSize = options?.maxSize ?? 900;
    const quality = options?.quality ?? 0.82;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const rawDataUrl = reader.result;
      // Skip resizing SVGs or tiny files
      if (file.type === 'image/svg+xml' || file.size < 45 * 1024) {
        onDone(rawDataUrl);
        return;
      }
      const img = new Image();
      img.onload = () => {
        try {
          const scale = Math.min(1, maxSize / Math.max(img.width || 1, img.height || 1));
          const targetW = Math.max(1, Math.round(img.width * scale));
          const targetH = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            onDone(rawDataUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, targetW, targetH);
          const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
          let compressed = canvas.toDataURL(outputType, quality);
          // Fallback to JPEG if PNG stays too large for localStorage
          if (outputType === 'image/png' && compressed.length > 260_000) {
            compressed = canvas.toDataURL('image/jpeg', quality);
          }
          onDone(compressed);
        } catch {
          onDone(rawDataUrl);
        }
      };
      img.onerror = () => onDone(rawDataUrl);
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  };

  const applyLogoImmediately = (nextLogo: string) => {
    const cleanLogo = nextLogo.trim() || DEFAULT_STORE_SETTINGS.logoImage;
    setDraftLogo(cleanLogo);
    onSaveStoreSettings({
      storeName: draftStoreName.trim() || storeSettings.storeName || 'حاتي الشيخ',
      logoImage: cleanLogo,
      googleReviewUrl:
        draftGoogleReviewUrl.trim() ||
        storeSettings.googleReviewUrl ||
        DEFAULT_STORE_SETTINGS.googleReviewUrl,
      whatsappNumber: draftWhatsappNumber.trim(),
      workingHoursEnabled: draftWorkingHoursEnabled,
      openingTime: draftOpeningTime || DEFAULT_STORE_SETTINGS.openingTime,
      closingTime: draftClosingTime || DEFAULT_STORE_SETTINGS.closingTime,
      closedMessage:
        draftClosedMessage.trim() || DEFAULT_STORE_SETTINGS.closedMessage,
    });
    setSettingsSaved(true);
    window.setTimeout(() => setSettingsSaved(false), 2400);
  };

  const openNewProductModal = () => {
    setEditingProduct(null);
    setNewName('');
    setNewCategory(categories[0]?.id || 'grills');
    setNewPrice('');
    setNewUnit('وجبة');
    setNewDescription('');
    setNewIngredients('');
    setNewImage('');
    setNewDiscount('');
    setNewSpicy(false);
    setNewPopular(true);
    setNewInStock(true);
    setNewShowQtyOptions(true);
    setShowAddProduct(true);
  };

  const openEditProductModal = (product: Product) => {
    setEditingProduct(product);
    setNewName(product.name);
    setNewCategory(product.category);
    setNewPrice(String(product.price));
    setNewUnit(product.unit || 'وجبة');
    setNewDescription(product.description || '');
    setNewIngredients(product.ingredients || '');
    setNewImage(product.image ? normalizeAssetUrl(product.image) : '');
    setNewDiscount(product.discountPercent ? String(product.discountPercent) : '');
    setNewSpicy(Boolean(product.isSpicy));
    setNewPopular(Boolean(product.isPopular));
    setNewInStock(product.inStock !== false);
    setNewShowQtyOptions(product.showQuantityOptions !== false);
    setShowAddProduct(true);
  };

  const openNewBanner = () => {
    setEditingBannerId(null);
    setBnKicker('عرض خاص');
    setBnTitle('');
    setBnHighlight('');
    setBnSubtitle('');
    setBnBadge('جديد');
    setBnCta('اطلب الآن');
    setBnImage(`${import.meta.env.BASE_URL}src/assets/images/egyptian_mixed_grills_1798774963438.jpg`);
    setBnLinkedProduct('');
    setShowBannerForm(true);
  };

  const openEditBanner = (slide: BannerSlide) => {
    setEditingBannerId(slide.id);
    setBnKicker(slide.kicker);
    setBnTitle(slide.title);
    setBnHighlight(slide.highlight);
    setBnSubtitle(slide.subtitle);
    setBnBadge(slide.badgeText);
    setBnCta(slide.ctaText);
    setBnImage(slide.image);
    setBnLinkedProduct(slide.linkedProductId || '');
    setShowBannerForm(true);
  };

  const handleSaveBannerForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bnTitle.trim() || !bnImage.trim()) return;

    const slide: BannerSlide = {
      id: editingBannerId || `bn-${Date.now()}`,
      kicker: bnKicker.trim(),
      title: bnTitle.trim(),
      highlight: bnHighlight.trim(),
      subtitle: bnSubtitle.trim(),
      badgeText: bnBadge.trim(),
      ctaText: bnCta.trim() || 'اطلب الآن',
      image: bnImage.trim(),
      linkedProductId: bnLinkedProduct || undefined,
    };

    const next = editingBannerId
      ? banners.map((b) => (b.id === editingBannerId ? slide : b))
      : [...banners, slide];
    onSaveBanners(next);
    setShowBannerForm(false);
  };

  const handleDeleteBanner = (id: string) => {
    if (banners.length <= 1) return;
    onSaveBanners(banners.filter((b) => b.id !== id));
  };

  const handleSaveSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveStoreSettings({
      storeName: draftStoreName.trim() || 'حاتي الشيخ',
      logoImage: draftLogo.trim() || DEFAULT_STORE_SETTINGS.logoImage,
      googleReviewUrl: draftGoogleReviewUrl.trim() || DEFAULT_STORE_SETTINGS.googleReviewUrl,
      whatsappNumber: draftWhatsappNumber.trim(),
      workingHoursEnabled: draftWorkingHoursEnabled,
      openingTime: draftOpeningTime || DEFAULT_STORE_SETTINGS.openingTime,
      closingTime: draftClosingTime || DEFAULT_STORE_SETTINGS.closingTime,
      closedMessage:
        draftClosedMessage.trim() || DEFAULT_STORE_SETTINGS.closedMessage,
    });
    setSettingsSaved(true);
    window.setTimeout(() => setSettingsSaved(false), 2400);
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(newPrice);
    if (newName.trim().length < 2 || !Number.isFinite(price) || price <= 0) return;

    const chosenCatLabel =
      categories.find((c) => c.id === newCategory)?.label ||
      CATEGORY_LABELS[newCategory] ||
      newCategory;

    const discountNum = Number(newDiscount);
    const discountPercent =
      Number.isFinite(discountNum) && discountNum > 0 && discountNum < 100
        ? Math.round(discountNum)
        : undefined;

    const cleanImage = newImage.trim() ? normalizeAssetUrl(newImage.trim()) : undefined;

    if (editingProduct) {
      onUpdateProduct({
        ...editingProduct,
        name: newName.trim(),
        category: newCategory,
        categoryLabel: chosenCatLabel,
        price: Math.round(price),
        unit: newUnit.trim() || 'وجبة',
        description:
          newDescription.trim() ||
          editingProduct.description ||
          'وجبة طازجة محضّرة عند الطلب في مطبخ حاتي الشيخ.',
        ingredients:
          newIngredients.trim() ||
          editingProduct.ingredients ||
          'مكونات طازجة يومياً · صوص حاتي',
        image: cleanImage,
        inStock: newInStock,
        isSpicy: newSpicy,
        isPopular: newPopular,
        discountPercent,
        showQuantityOptions: newShowQtyOptions,
      });
    } else {
      onAddProduct({
        name: newName.trim(),
        category: newCategory,
        categoryLabel: chosenCatLabel,
        price: Math.round(price),
        unit: newUnit.trim() || 'وجبة',
        description:
          newDescription.trim() || 'وجبة طازجة محضّرة عند الطلب في مطبخ حاتي الشيخ.',
        ingredients: newIngredients.trim() || 'مكونات طازجة يومياً · صوص حاتي',
        image: cleanImage,
        inStock: newInStock,
        isSpicy: newSpicy,
        isPopular: newPopular,
        discountPercent,
        showQuantityOptions: newShowQtyOptions,
        isDrinkIllustration: false,
        availableAddons: [
          { id: 'cheese', label: 'إضافة جبن شيدر', price: 25 },
          { id: 'sauce', label: 'صوص حاتي الخاص', price: 15 },
        ],
      });
    }

    setEditingProduct(null);
    setNewName('');
    setNewPrice('');
    setNewDescription('');
    setNewIngredients('');
    setNewImage('');
    setNewDiscount('');
    setNewSpicy(false);
    setShowAddProduct(false);
  };

  const handleSavePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveInlinePromo({
      ...draftPromo,
      kicker: draftPromo.kicker.trim(),
      title: draftPromo.title.trim() || 'عرض خاص',
      subtitle: draftPromo.subtitle.trim(),
      ctaText: draftPromo.ctaText.trim() || 'اطلب العرض',
      image: draftPromo.image.trim(),
    });
    setPromoSaved(true);
    window.setTimeout(() => setPromoSaved(false), 2200);
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newCatLabel.trim();
    if (!label) return;
    const id = `cat-${Date.now()}`;
    onSaveCategories([
      ...categories,
      {
        id,
        label,
        iconKey: newCatIconKey,
        iconImage: newCatImage.trim() || undefined,
      },
    ]);
    setNewCatLabel('');
    setNewCatImage('');
  };

  const handleUpdateCategory = (id: string, patch: Partial<CategoryItem>) => {
    onSaveCategories(categories.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const handleDeleteCategory = (id: string) => {
    onSaveCategories(categories.filter((c) => c.id !== id));
  };

  const handleAddQuantityOption = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newQtyLabel.trim();
    if (!label) return;
    const extra = Number(newQtyExtra);
    onSaveQuantityOptions([
      ...quantityOptions,
      {
        id: `qty-${Date.now()}`,
        label,
        extra: Number.isFinite(extra) ? Math.round(extra) : 0,
      },
    ]);
    setNewQtyLabel('');
    setNewQtyExtra('0');
  };

  const handleUpdateQuantityOption = (id: string, patch: Partial<QuantityOption>) => {
    onSaveQuantityOptions(quantityOptions.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  };

  const handleDeleteQuantityOption = (id: string) => {
    if (quantityOptions.length <= 1) return;
    onSaveQuantityOptions(quantityOptions.filter((o) => o.id !== id));
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10 pb-28 md:pb-16 min-h-[calc(100vh-140px)]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
        <div>
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C9B3AE] hover:text-[#D9B372] mb-2 cursor-pointer"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span>العودة إلى المتجر</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#FAF3EC]">
            لوحة التحكم — <span className="text-[#D9B372]">{storeSettings.storeName}</span>
          </h1>
          <p className="text-sm text-[#C9B3AE] mt-1">
            إدارة الطلبات بالجنيه المصري، البنر المتحرك، شعار المحل، ورابط تقييمات جوجل.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="hidden xl:inline-flex items-center px-3 py-1.5 rounded-full text-[11px] bg-white/[0.06] border border-white/[0.1] text-[#E8CE9A]">
            {session.email}
          </span>
          <button
            type="button"
            onClick={() => {
              unlockOrderAudio();
              if (
                !soundEnabled &&
                typeof Notification !== 'undefined' &&
                Notification.permission === 'default'
              ) {
                Notification.requestPermission().catch(() => {});
              }
              onToggleSound();
            }}
            title={soundEnabled ? 'كتم التنبيه الصوتي' : 'تفعيل تنبيه الطلبات الجديدة'}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border text-xs font-semibold cursor-pointer ${
              soundEnabled
                ? 'bg-[#D9B372]/20 border-[#D9B372]/45 text-[#E8CE9A]'
                : 'bg-white/[0.06] border-white/[0.1] text-[#C9B3AE]'
            }`}
          >
            {soundEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => {
              unlockOrderAudio();
              playNewOrderChime();
            }}
            title="تجربة صوت الجرس"
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-full bg-white/[0.07] border border-[#D9B372]/35 hover:bg-[#D9B372]/20 text-xs font-semibold text-[#E8CE9A] cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span className="hidden sm:inline">تجربة الجرس</span>
          </button>
          <button
            type="button"
            onClick={onRefreshOrders}
            title="تحديث الطلبات من قاعدة البيانات"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-white/[0.07] border border-white/[0.12] hover:bg-white/[0.12] text-xs font-semibold text-[#FAF3EC] cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
          {activeTab === 'orders' && (
            <button
              type="button"
              onClick={() => exportOrdersToCsv(orders)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.07] border border-white/[0.12] hover:bg-white/[0.12] text-xs font-semibold text-[#FAF3EC] cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>تصدير CSV</span>
            </button>
          )}
          {activeTab === 'banners' && (
            <button
              type="button"
              onClick={openNewBanner}
              className="btn-brand-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold text-white cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة بنر</span>
            </button>
          )}
          {activeTab === 'products' && (
            <button
              type="button"
              onClick={openNewProductModal}
              className="btn-brand-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold text-white cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة صنف</span>
            </button>
          )}
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[#B82520]/22 border border-[#FF948A]/35 hover:bg-[#B82520]/35 text-xs font-semibold text-[#FFABA3] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>خروج</span>
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 my-7">
        <div className="rounded-2xl glass-panel p-5">
          <p className="text-xs text-[#C9B3AE] mb-1.5">إجمالي الطلبات</p>
          <p className="text-2xl sm:text-3xl font-bold text-[#FAF3EC] tabular-nums">
            {metrics.totalOrders}
          </p>
        </div>
        <div className="rounded-2xl glass-panel p-5">
          <p className="text-xs text-[#C9B3AE] mb-1.5">إجمالي المبيعات</p>
          <p className="text-2xl sm:text-3xl font-bold text-[#D9B372] tabular-nums">
            {formatCurrency(metrics.totalSales)}
          </p>
        </div>
        <div className="rounded-2xl glass-panel p-5">
          <p className="text-xs text-[#C9B3AE] mb-1.5">طلبات جديدة</p>
          <p className="text-2xl sm:text-3xl font-bold text-[#E8CE9A] tabular-nums">
            {metrics.pendingCount}
          </p>
        </div>
        <div className="rounded-2xl glass-panel p-5">
          <p className="text-xs text-[#C9B3AE] mb-1.5">أصناف القائمة</p>
          <p className="text-2xl sm:text-3xl font-bold text-[#6CE0A0] tabular-nums">
            {metrics.productsCount}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/[0.06] border border-white/[0.08] mb-6 overflow-x-auto max-w-full hide-scrollbar">
        {(
          [
            ['orders', `الطلبات (${orders.length})`],
            ['staff', `الاستاف (${staffAccounts.length})`],
            ['payments', `طرق الدفع (${paymentMethods.length})`],
            ['banners', `البنرات (${banners.length})`],
            ['categories', `الأيقونات (${categories.length})`],
            ['quantities', `الكمية (${quantityOptions.length})`],
            ['settings', 'الإعدادات وتقييم جوجل'],
            ['products', `القائمة (${products.length})`],
            ['files', 'الملفات الأربعة'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
              activeTab === key ? 'btn-brand-glow text-white' : 'text-[#DFCCC5] hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3 justify-between">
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

          {filteredOrders.length === 0 ? (
            <div className="rounded-3xl glass-panel py-16 text-center text-sm text-[#C9B3AE]">
              لا توجد طلبات مطابقة حالياً.
            </div>
          ) : (
            <div className="rounded-3xl glass-panel overflow-x-auto">
              <table className="w-full text-right border-collapse min-w-[780px] text-sm">
                <thead>
                  <tr className="border-b border-white/[0.08] text-xs font-semibold text-[#C9B3AE]">
                    <th className="py-4 px-4">رقم الطلب</th>
                    <th className="py-4 px-4">العميل</th>
                    <th className="py-4 px-4">الأصناف والتخصيصات</th>
                    <th className="py-4 px-4">الإجمالي</th>
                    <th className="py-4 px-4">الوقت</th>
                    <th className="py-4 px-4">الحالة</th>
                    <th className="py-4 px-4 text-center">إجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filteredOrders.map((order) => {
                    const meta = ORDER_STATUS_META[order.status];
                    return (
                      <tr key={order.id} className="hover:bg-white/[0.03] transition-colors">
                        <td className="py-3.5 px-4 font-bold text-[#D9B372] tabular-nums" dir="ltr">
                          {order.id}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-[#FAF3EC]">{order.customerName}</div>
                          <div className="text-xs text-[#C9B3AE] tabular-nums" dir="ltr">
                            {order.phone} · {order.city}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#E6D6CF] max-w-[260px]">
                          {order.items.map((item, idx) => (
                            <div key={`${order.id}-${item.productId}-${idx}`} className="truncate">
                              {item.quantity}× {item.name} ({item.sizeLabel}
                              {item.addons.length ? ` + ${item.addons.join('، ')}` : ''})
                            </div>
                          ))}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-[#FAF3EC] tabular-nums">
                          {formatCurrency(order.total)}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#C9B3AE] whitespace-nowrap">
                          {formatArabicDate(order.createdAt)}
                        </td>
                        <td className="py-3.5 px-4">
                          <select
                            aria-label={`حالة ${order.id}`}
                            value={order.status}
                            onChange={(e) =>
                              onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                            }
                            className={`text-xs font-semibold px-3 py-1.5 rounded-full border cursor-pointer focus:outline-none ${meta.bgClass} ${meta.textClass} ${meta.borderClass}`}
                          >
                            {(Object.keys(ORDER_STATUS_META) as OrderStatus[]).map((st) => (
                              <option key={st} value={st} className="bg-[#23080B] text-white">
                                {ORDER_STATUS_META[st].label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => setSelectedOrder(order)}
                              aria-label="عرض التفاصيل"
                              className="w-9 h-9 rounded-full hover:bg-white/[0.08] text-[#DFCCC5] hover:text-white inline-flex items-center justify-center cursor-pointer"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteOrder(order.id)}
                              aria-label="حذف"
                              className="w-9 h-9 rounded-full hover:bg-[#C93B2B]/20 text-[#DFCCC5] hover:text-[#FF8578] inline-flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Animated Banners + Middle Inline Promo Banner Tab */}
      {activeTab === 'banners' && (
        <div className="space-y-8">
          {/* Editable Inline Middle Promo Banner (shown after first 2 products) */}
          <form
            onSubmit={handleSavePromoSubmit}
            className="rounded-3xl glass-panel p-6 space-y-4 border-[#D9B372]/35"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#FAF3EC]">
                  بنر العروض الصغير وسط الطلبات (بعد أول 2 طلبات)
                </h2>
                <p className="text-xs text-[#C9B3AE]">
                  يظهر هذا البنر مباشرة بعد أول منتجين في الصفحة الرئيسية.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#E8CE9A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draftPromo.enabled}
                  onChange={(e) => setDraftPromo({ ...draftPromo, enabled: e.target.checked })}
                  className="accent-[#D9B372] w-4 h-4"
                />
                <span>إظهار البنر</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">العنوان *</label>
                <input
                  type="text"
                  required
                  value={draftPromo.title}
                  onChange={(e) => setDraftPromo({ ...draftPromo, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-[#D9B372]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">النص العلوي الصغير</label>
                <input
                  type="text"
                  value={draftPromo.kicker}
                  onChange={(e) => setDraftPromo({ ...draftPromo, kicker: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-[#D9B372]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">الوصف المختصر</label>
                <input
                  type="text"
                  value={draftPromo.subtitle}
                  onChange={(e) => setDraftPromo({ ...draftPromo, subtitle: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-[#D9B372]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">نص الزر</label>
                <input
                  type="text"
                  value={draftPromo.ctaText}
                  onChange={(e) => setDraftPromo({ ...draftPromo, ctaText: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-[#D9B372]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">صورة البنر (رابط أو رفع)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    dir="ltr"
                    value={draftPromo.image}
                    onChange={(e) => setDraftPromo({ ...draftPromo, image: e.target.value })}
                    className="flex-1 px-3.5 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-xs text-white focus:outline-none focus:border-[#D9B372]"
                  />
                  <label className="px-3 py-2 rounded-xl bg-white/[0.08] border border-white/[0.12] text-xs text-white cursor-pointer whitespace-nowrap">
                    رفع
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) readImageAsDataUrl(f, (url) => setDraftPromo({ ...draftPromo, image: url }));
                      }}
                    />
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">المنتج عند الضغط</label>
                <select
                  value={draftPromo.linkedProductId || ''}
                  onChange={(e) => setDraftPromo({ ...draftPromo, linkedProductId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-xs text-white focus:outline-none focus:border-[#D9B372]"
                >
                  <option value="hs-family-tray">صينية حاتي الشيخ الملكية</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="btn-brand-glow px-6 py-2.5 rounded-full text-xs font-bold text-white cursor-pointer"
              >
                حفظ بنر الوسط
              </button>
              {promoSaved && (
                <span className="text-xs text-[#6CE0A0]">تم حفظ بنر العروض الصغير بنجاح.</span>
              )}
            </div>
          </form>

          <div>
            <h2 className="text-lg font-bold text-[#FAF3EC] mb-4">شرائح البنر العلوي المتحرك</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {banners.map((slide) => (
                <div key={slide.id} className="rounded-3xl glass-panel overflow-hidden flex flex-col">
                  <div className="relative aspect-[16/9] bg-[#26090C]">
                    <img
                      src={slide.image}
                      alt={slide.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1D0709] via-transparent to-transparent" />
                    {slide.badgeText && (
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/65 text-[11px] font-bold text-[#E8CE9A]">
                        {slide.badgeText}
                      </span>
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col">
                    <p className="text-[11px] text-[#E8CE9A] mb-1">{slide.kicker}</p>
                    <h3 className="text-lg font-bold text-[#FAF3EC] mb-1">
                      {slide.title} <span className="text-[#D9B372]">{slide.highlight}</span>
                    </h3>
                    <p className="text-xs text-[#C9B3AE] mb-4 line-clamp-2">{slide.subtitle}</p>
                    <div className="mt-auto flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditBanner(slide)}
                        className="flex-1 py-2 rounded-full bg-white/[0.08] hover:bg-[#D9B372] text-xs font-semibold text-white transition-colors cursor-pointer"
                      >
                        تعديل الشريحة
                      </button>
                      <button
                        type="button"
                        disabled={banners.length <= 1}
                        onClick={() => handleDeleteBanner(slide.id)}
                        aria-label="حذف البنر"
                        className="w-9 h-9 rounded-full bg-[#C93B2B]/15 hover:bg-[#C93B2B]/30 text-[#FF8578] disabled:opacity-35 inline-flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-bold text-[#FAF3EC] mb-1">
              بنرات جاهزة بألوان وشعار الموقع
            </h2>
            <p className="text-xs text-[#C9B3AE] mb-4">
              يمكنك معاينتها أو تحميلها مباشرة أو إضافتها إلى البنر العلوي بضغطة واحدة.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                {
                  id: 'tpl-welcome',
                  file: 'banner_welcome_haty_1798701488396.jpg',
                  kicker: 'أهلاً بكم',
                  title: 'مرحباً بكم في',
                  highlight: 'حاتي الشيخ',
                  subtitle: 'أشهى المشويات المصرية الطازجة على الفحم يومياً.',
                  badgeText: 'ترحيب',
                  ctaText: 'تصفّح القائمة',
                },
                {
                  id: 'tpl-offer',
                  file: 'banner_special_offer_1798701491270.jpg',
                  kicker: 'عرض خاص لفترة محدودة',
                  title: 'صينية العائلة',
                  highlight: 'المشكّلة',
                  subtitle: 'كفتة ومشويات وريش مع الأرز والطحينة والخبز الطازج.',
                  badgeText: 'عرض مميز',
                  ctaText: 'اطلب العرض',
                },
                {
                  id: 'tpl-hospitality',
                  file: 'banner_promo_hospitality_1798701490776.jpg',
                  kicker: 'جودة الضيافة',
                  title: 'طلب سريع',
                  highlight: 'وتوصيل ساخن',
                  subtitle: 'وجباتك محضّرة عند الطلب وتصلك ساخنة حتى باب بيتك.',
                  badgeText: 'طازج الآن',
                  ctaText: 'اطلب الآن',
                },
                {
                  id: 'tpl-grills',
                  file: 'banner_grills_hero_1798701488942.jpg',
                  kicker: 'على الفحم مباشرة',
                  title: 'أصالة',
                  highlight: 'المشويات',
                  subtitle: 'شيش طاووق وكفتة وريش ضاني متبّلة بخلطة حاتي الخاصة.',
                  badgeText: 'الأكثر طلباً',
                  ctaText: 'اطلبها الآن',
                },
              ].map((tpl) => {
                const imgUrl = normalizeAssetUrl(`/src/assets/images/${tpl.file}`);
                return (
                  <div
                    key={tpl.id}
                    className="rounded-3xl glass-panel overflow-hidden flex flex-col border-[#D9B372]/25"
                  >
                    <div className="relative aspect-[16/9] bg-[#1D0709]">
                      <img
                        src={imgUrl}
                        alt={`${tpl.title} ${tpl.highlight}`}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const target = e.currentTarget;
                          if (target.dataset.fallbackUsed) return;
                          target.dataset.fallbackUsed = '1';
                          target.src = normalizeAssetUrl(
                            '/src/assets/images/egyptian_family_tray_1798774965475.jpg'
                          );
                        }}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#FAF3EC] truncate">
                          {tpl.title} <span className="text-[#D9B372]">{tpl.highlight}</span>
                        </p>
                        <p className="text-[11px] text-[#C9B3AE] truncate">{tpl.badgeText}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <a
                          href={imgUrl}
                          download={tpl.file}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.08] border border-white/[0.14] hover:bg-white/[0.14] text-xs font-semibold text-[#FAF3EC]"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>تحميل</span>
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            onSaveBanners([
                              ...banners,
                              {
                                id: `bn-${Date.now()}`,
                                kicker: tpl.kicker,
                                title: tpl.title,
                                highlight: tpl.highlight,
                                subtitle: tpl.subtitle,
                                badgeText: tpl.badgeText,
                                ctaText: tpl.ctaText,
                                image: imgUrl,
                              },
                            ])
                          }
                          className="btn-brand-glow inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-white cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>إضافة للموقع</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Editable & Deletable Category Icons Tab (below Search Bar) */}
      {activeTab === 'categories' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddCategory}
            className="rounded-3xl glass-panel p-6 space-y-4 border-[#D9B372]/35"
          >
            <h2 className="text-lg font-bold text-[#FAF3EC]">
              إضافة أيقونة / قسم جديد أسفل البحث
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">اسم القسم *</label>
                <input
                  type="text"
                  required
                  value={newCatLabel}
                  onChange={(e) => setNewCatLabel(e.target.value)}
                  placeholder="مثال: مشويات"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-[#D9B372]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">أيقونة جاهزة</label>
                <select
                  value={newCatIconKey}
                  onChange={(e) => setNewCatIconKey(e.target.value as CategoryIconKey)}
                  className="w-full px-3 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-[#D9B372]"
                >
                  {ICON_PRESETS.map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">أو صورة مخصصة (اختياري)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    dir="ltr"
                    value={newCatImage}
                    onChange={(e) => setNewCatImage(e.target.value)}
                    placeholder="https://..."
                    className="flex-1 px-3 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-xs text-white focus:outline-none focus:border-[#D9B372]"
                  />
                  <label className="px-3 py-2 rounded-xl bg-white/[0.08] border border-white/[0.12] text-xs text-white cursor-pointer whitespace-nowrap">
                    رفع
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) readImageAsDataUrl(f, setNewCatImage);
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
            <button
              type="submit"
              className="btn-brand-glow inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold text-white cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة أيقونة</span>
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat) => (
              <div key={cat.id} className="rounded-2xl glass-panel p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {cat.iconImage ? (
                      <img
                        src={cat.iconImage}
                        alt={cat.label}
                        className="w-11 h-11 rounded-full object-cover border border-[#D9B372]/50 shrink-0"
                      />
                    ) : (
                      <CategoryFoodSvg category={cat.iconKey} className="w-11 h-11 shrink-0" />
                    )}
                    <input
                      type="text"
                      value={cat.label}
                      onChange={(e) => handleUpdateCategory(cat.id, { label: e.target.value })}
                      className="flex-1 min-w-0 px-3 py-1.5 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-sm font-semibold text-white focus:outline-none focus:border-[#D9B372]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat.id)}
                    aria-label={`حذف ${cat.label}`}
                    className="w-9 h-9 rounded-full bg-[#C93B2B]/15 hover:bg-[#C93B2B]/35 text-[#FF8578] inline-flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={cat.iconKey}
                    onChange={(e) =>
                      handleUpdateCategory(cat.id, {
                        iconKey: e.target.value as CategoryIconKey,
                        iconImage: undefined,
                      })
                    }
                    className="px-2.5 py-1.5 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-xs text-white focus:outline-none focus:border-[#D9B372]"
                  >
                    {ICON_PRESETS.map((p) => (
                      <option key={p.key} value={p.key}>
                        أيقونة: {p.label}
                      </option>
                    ))}
                  </select>

                  <label className="px-2.5 py-1.5 rounded-xl bg-white/[0.08] border border-white/[0.12] text-xs text-center text-[#E8CE9A] cursor-pointer">
                    رفع صورة للأيقونة
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) readImageAsDataUrl(f, (url) => handleUpdateCategory(cat.id, { iconImage: url }));
                      }}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Editable Quantity / Weight Options Tab (كيلو / نصف كيلو / ربع كيلو / 1/8 كيلو) */}
      {activeTab === 'quantities' && (
        <div className="space-y-6 max-w-2xl">
          <form
            onSubmit={handleAddQuantityOption}
            className="rounded-3xl glass-panel p-6 space-y-4 border-[#D9B372]/35"
          >
            <div>
              <h2 className="text-lg font-bold text-[#FAF3EC]">
                إدارة أزرار الكمية (بدلاً من الحجم)
              </h2>
              <p className="text-xs text-[#C9B3AE]">
                تحكّم في أسماء أزرار الاختيار مثل: كيلو، نصف كيلو، ربع كيلو، 1/8 كيلو، وفرق السعر بالجنيه المصري.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#E6D6CF] mb-1">اسم الزر *</label>
                <input
                  type="text"
                  required
                  value={newQtyLabel}
                  onChange={(e) => setNewQtyLabel(e.target.value)}
                  placeholder="مثال: 2 كيلو أو ثمن كيلو"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-[#D9B372]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">فرق السعر (ج.م)</label>
                <input
                  type="number"
                  value={newQtyExtra}
                  onChange={(e) => setNewQtyExtra(e.target.value)}
                  placeholder="0 أو 120 أو -45"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-white tabular-nums focus:outline-none focus:border-[#D9B372]"
                />
              </div>
            </div>
            <button
              type="submit"
              className="btn-brand-glow inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold text-white cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة زر كمية</span>
            </button>
          </form>

          <div className="space-y-3">
            {quantityOptions.map((opt) => (
              <div
                key={opt.id}
                className="rounded-2xl glass-panel p-4 flex flex-col sm:flex-row sm:items-center gap-3"
              >
                <input
                  type="text"
                  value={opt.label}
                  onChange={(e) => handleUpdateQuantityOption(opt.id, { label: e.target.value })}
                  aria-label="اسم الكمية"
                  className="flex-1 px-3.5 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-sm font-semibold text-white focus:outline-none focus:border-[#D9B372]"
                />
                <div className="flex items-center gap-2">
                  <label className="text-[11px] text-[#C9B3AE] whitespace-nowrap">فرق السعر:</label>
                  <input
                    type="number"
                    value={opt.extra}
                    onChange={(e) =>
                      handleUpdateQuantityOption(opt.id, {
                        extra: Number.isFinite(Number(e.target.value)) ? Number(e.target.value) : 0,
                      })
                    }
                    className="w-24 px-3 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-[#E8CE9A] tabular-nums focus:outline-none focus:border-[#D9B372]"
                  />
                  <span className="text-xs text-[#C9B3AE]">ج.م</span>
                  <button
                    type="button"
                    disabled={quantityOptions.length <= 1}
                    onClick={() => handleDeleteQuantityOption(opt.id)}
                    aria-label={`حذف ${opt.label}`}
                    className="w-9 h-9 rounded-full bg-[#C93B2B]/15 hover:bg-[#C93B2B]/35 text-[#FF8578] disabled:opacity-35 inline-flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Per-product toggle: decide WHICH products display Quantity weight buttons */}
          <div className="rounded-3xl glass-panel p-5 sm:p-6 space-y-3 border-[#D9B372]/25">
            <div>
              <h3 className="text-base font-bold text-[#FAF3EC]">
                اختيار الطلبات التي تظهر فيها أزرار الكمية
              </h3>
              <p className="text-xs text-[#C9B3AE] mt-0.5">
                فعّل الأزرار للأصناف التي تُباع بالوزن (كيلو/نصف/ربع)، وأخفها للأصناف الجاهزة أو المشروبات.
              </p>
            </div>
            <div className="divide-y divide-white/[0.07]">
              {products.map((product) => {
                const enabled = product.showQuantityOptions !== false;
                return (
                  <div
                    key={product.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#FAF3EC] truncate">
                        {product.name}
                      </p>
                      <p className="text-[11px] text-[#C9B3AE]">
                        {product.categoryLabel} · {formatCurrency(product.price)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleProductQuantityOptions(product.id)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border shrink-0 cursor-pointer transition-colors ${
                        enabled
                          ? 'bg-[#D9B372]/22 border-[#D9B372] text-[#E8CE9A]'
                          : 'bg-white/[0.05] border-white/[0.12] text-[#A98F89]'
                      }`}
                    >
                      {enabled ? 'ظاهرة على الطلب' : 'مخفية'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Editable Payment Methods Tab */}
      {activeTab === 'payments' && (
        <div className="space-y-6 max-w-3xl">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newPayLabel.trim()) return;
              onSavePaymentMethods([
                ...paymentMethods,
                {
                  id: `pay-${Date.now()}`,
                  label: newPayLabel.trim(),
                  iconKey: newPayIcon,
                  accountInfo: newPayAccount.trim(),
                  accountHolder: newPayHolder.trim(),
                  instructions: newPayInstructions.trim(),
                  enabled: true,
                },
              ]);
              setNewPayLabel('');
              setNewPayAccount('');
              setNewPayHolder('');
              setNewPayInstructions('');
            }}
            className="rounded-3xl glass-panel p-5 sm:p-6 space-y-4 border-[#D9B372]/30"
          >
            <div>
              <h2 className="text-lg font-bold text-[#FAF3EC] flex items-center gap-2">
                <Wallet className="w-5 h-5 text-[#D9B372]" />
                <span>إضافة طريقة دفع أو حساب جديد</span>
              </h2>
              <p className="text-xs text-[#C9B3AE] mt-1">
                أضف حسابات الكاشير، إنستا باي، الحساب البنكي، فودافون كاش أو أي محفظة إلكترونية أخرى.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">اسم طريقة الدفع *</label>
                <input
                  required
                  value={newPayLabel}
                  onChange={(e) => setNewPayLabel(e.target.value)}
                  placeholder="مثال: فودافون كاش 2"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.12] text-sm text-white focus:outline-none focus:border-[#D9B372]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">الأيقونة</label>
                <select
                  value={newPayIcon}
                  onChange={(e) => setNewPayIcon(e.target.value as PaymentIconKey)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.12] text-sm text-white focus:outline-none focus:border-[#D9B372]"
                >
                  {PAYMENT_ICON_OPTIONS.map((opt) => (
                    <option key={opt.key} value={opt.key} className="bg-[#23080B]">
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">رقم الحساب / المحفظة</label>
                <input
                  dir="ltr"
                  value={newPayAccount}
                  onChange={(e) => setNewPayAccount(e.target.value)}
                  placeholder="010xxxxxxxx / user@instapay / IBAN"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.12] text-sm text-right text-white focus:outline-none focus:border-[#D9B372]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">اسم صاحب الحساب (اختياري)</label>
                <input
                  value={newPayHolder}
                  onChange={(e) => setNewPayHolder(e.target.value)}
                  placeholder="اسم صاحب الحساب أو المحل"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.12] text-sm text-white focus:outline-none focus:border-[#D9B372]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#E6D6CF] mb-1">تعليمات للعميل (اختياري)</label>
              <input
                value={newPayInstructions}
                onChange={(e) => setNewPayInstructions(e.target.value)}
                placeholder="مثال: اكتب رقم العملية في خانة الملاحظات"
                className="w-full px-3.5 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.12] text-sm text-white focus:outline-none focus:border-[#D9B372]"
              />
            </div>

            <button
              type="submit"
              className="btn-brand-glow inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold text-white cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة حساب دفع</span>
            </button>
          </form>

          <div className="space-y-3">
            {paymentMethods.map((method) => (
              <div key={method.id} className="rounded-2xl glass-panel p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-xl bg-[#2A0B0E] border border-[#D9B372]/35 flex items-center justify-center shrink-0 text-[#E8CE9A]">
                      <PaymentMethodIcon iconKey={method.iconKey} className="w-5 h-5" />
                    </div>
                    <input
                      value={method.label}
                      onChange={(e) =>
                        onSavePaymentMethods(
                          paymentMethods.map((m) =>
                            m.id === method.id ? { ...m, label: e.target.value } : m
                          )
                        )
                      }
                      aria-label="اسم طريقة الدفع"
                      className="flex-1 min-w-0 px-3 py-1.5 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-sm font-semibold text-white focus:outline-none focus:border-[#D9B372]"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        onSavePaymentMethods(
                          paymentMethods.map((m) =>
                            m.id === method.id ? { ...m, enabled: !m.enabled } : m
                          )
                        )
                      }
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                        method.enabled
                          ? 'bg-[#1B8A4E]/22 border-[#6CE0A0]/40 text-[#6CE0A0]'
                          : 'bg-white/[0.05] border-white/[0.12] text-[#A98F89]'
                      }`}
                    >
                      {method.enabled ? 'مفعّل' : 'مخفي'}
                    </button>
                    <button
                      type="button"
                      disabled={paymentMethods.length <= 1}
                      onClick={() =>
                        onSavePaymentMethods(paymentMethods.filter((m) => m.id !== method.id))
                      }
                      aria-label={`حذف ${method.label}`}
                      className="w-8 h-8 rounded-full bg-[#C93B2B]/15 hover:bg-[#C93B2B]/35 text-[#FF8578] disabled:opacity-35 inline-flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select
                    value={method.iconKey}
                    onChange={(e) =>
                      onSavePaymentMethods(
                        paymentMethods.map((m) =>
                          m.id === method.id
                            ? { ...m, iconKey: e.target.value as PaymentIconKey }
                            : m
                        )
                      )
                    }
                    className="px-3 py-1.5 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-xs text-white focus:outline-none focus:border-[#D9B372]"
                  >
                    {PAYMENT_ICON_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key} className="bg-[#23080B]">
                        أيقونة: {opt.label}
                      </option>
                    ))}
                  </select>
                  <input
                    dir="ltr"
                    value={method.accountInfo}
                    placeholder="رقم الحساب / المحفظة"
                    onChange={(e) =>
                      onSavePaymentMethods(
                        paymentMethods.map((m) =>
                          m.id === method.id ? { ...m, accountInfo: e.target.value } : m
                        )
                      )
                    }
                    className="px-3 py-1.5 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-xs text-right text-[#E8CE9A] focus:outline-none focus:border-[#D9B372]"
                  />
                  <input
                    value={method.accountHolder || ''}
                    placeholder="اسم صاحب الحساب"
                    onChange={(e) =>
                      onSavePaymentMethods(
                        paymentMethods.map((m) =>
                          m.id === method.id ? { ...m, accountHolder: e.target.value } : m
                        )
                      )
                    }
                    className="px-3 py-1.5 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-xs text-white focus:outline-none focus:border-[#D9B372]"
                  />
                </div>
                <input
                  value={method.instructions || ''}
                  placeholder="تعليمات للعميل..."
                  onChange={(e) =>
                    onSavePaymentMethods(
                      paymentMethods.map((m) =>
                        m.id === method.id ? { ...m, instructions: e.target.value } : m
                      )
                    )
                  }
                  className="w-full px-3 py-1.5 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-xs text-[#DFCCC5] focus:outline-none focus:border-[#D9B372]"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Store Logo & Name Settings Tab */}
      {activeTab === 'settings' && (
        <form
          onSubmit={handleSaveSettingsSubmit}
          className="max-w-xl rounded-3xl glass-panel p-6 sm:p-8 space-y-6"
        >
          <div>
            <h2 className="text-xl font-bold text-[#FAF3EC] mb-1">أيقونة واسم المحل</h2>
            <p className="text-xs text-[#C9B3AE]">
              تظهر صورة المحل على اليمين واسم المحل في منتصف الشريط العلوي الشفاف.
            </p>
          </div>

          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-[#D9B372]/60 bg-[#2A0B0E] flex items-center justify-center shrink-0">
              {draftLogo ? (
                <img
                  src={draftLogo}
                  alt="معاينة شعار المحل"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <AnimatedFlameIcon className="w-9 h-9" />
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.08] border border-white/[0.14] hover:bg-white/[0.14] text-xs font-semibold text-white cursor-pointer w-fit">
                <ImagePlus className="w-4 h-4 text-[#D9B372]" />
                <span>رفع صورة من الجهاز</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      readImageAsDataUrl(
                        file,
                        (dataUrl) => applyLogoImmediately(dataUrl),
                        { maxSize: 256, quality: 0.85 }
                      );
                    }
                    e.target.value = '';
                  }}
                />
              </label>
              {draftLogo && draftLogo !== DEFAULT_STORE_SETTINGS.logoImage && (
                <button
                  type="button"
                  onClick={() => applyLogoImmediately(DEFAULT_STORE_SETTINGS.logoImage)}
                  className="text-xs text-[#FF948A] hover:underline w-fit cursor-pointer"
                >
                  استعادة الشعار الرسمي
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#E6D6CF] mb-1.5">
              أو ضع رابط صورة اللوجو (URL)
            </label>
            <input
              type="text"
              dir="ltr"
              value={draftLogo}
              onChange={(e) => setDraftLogo(e.target.value)}
              placeholder="https://example.com/logo.png"
              className="w-full px-4 py-2.5 rounded-2xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-[#FAF3EC] placeholder:text-[#A98F89] focus:outline-none focus:border-[#D9B372]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#E6D6CF] mb-1.5">اسم المحل</label>
            <input
              type="text"
              required
              value={draftStoreName}
              onChange={(e) => setDraftStoreName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-[#FAF3EC] focus:outline-none focus:border-[#D9B372]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#E6D6CF] mb-1.5">
              رقم الواتساب للتواصل
            </label>
            <input
              type="tel"
              dir="ltr"
              value={draftWhatsappNumber}
              onChange={(e) => setDraftWhatsappNumber(e.target.value)}
              placeholder="01000000000"
              className="w-full px-4 py-2.5 rounded-2xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-right text-[#FAF3EC] placeholder:text-[#A98F89] tabular-nums focus:outline-none focus:border-[#D9B372]"
            />
            {draftWhatsappNumber.trim() && (
              <a
                href={formatWhatsAppUrl(draftWhatsappNumber, 'مرحباً، تجربة رابط الواتساب')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-[#6CE0A0] hover:underline mt-2"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>تجربة فتح واتساب الرقم</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          <div className="rounded-2xl bg-black/25 border border-[#D9B372]/25 p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#D9B372]" />
                <span className="text-sm font-bold text-[#FAF3EC]">مواعيد العمل</span>
              </div>
              {(() => {
                const openPreview = isStoreOpenNow({
                  storeName: draftStoreName,
                  logoImage: draftLogo,
                  googleReviewUrl: draftGoogleReviewUrl,
                  whatsappNumber: draftWhatsappNumber,
                  workingHoursEnabled: draftWorkingHoursEnabled,
                  openingTime: draftOpeningTime,
                  closingTime: draftClosingTime,
                  closedMessage: draftClosedMessage,
                });
                return (
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                      openPreview
                        ? 'bg-[#1B8A4E]/25 text-[#6CE0A0] border-[#6CE0A0]/40'
                        : 'bg-[#B82520]/30 text-[#FF948A] border-[#FF948A]/45'
                    }`}
                  >
                    {openPreview ? 'الحالة الآن: مفتوح' : 'الحالة الآن: مغلق'}
                  </span>
                );
              })()}
            </div>

            <label className="flex items-center gap-2.5 text-xs text-[#E6D6CF] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={draftWorkingHoursEnabled}
                onChange={(e) => setDraftWorkingHoursEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#D9B372] cursor-pointer"
              />
              <span>تفعيل مواعيد العمل وإظهار «المحل مغلق حالياً» تلقائياً بعد انتهاء الموعد</span>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#C9B3AE] mb-1">
                  وقت الفتح
                </label>
                <input
                  type="time"
                  dir="ltr"
                  value={draftOpeningTime}
                  onChange={(e) => setDraftOpeningTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-[#FAF3EC] focus:outline-none focus:border-[#D9B372]"
                />
                <span className="block text-[10px] text-[#A98F89] mt-1">
                  {formatTimeArabic12h(draftOpeningTime)}
                </span>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#C9B3AE] mb-1">
                  وقت الإغلاق
                </label>
                <input
                  type="time"
                  dir="ltr"
                  value={draftClosingTime}
                  onChange={(e) => setDraftClosingTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-[#FAF3EC] focus:outline-none focus:border-[#D9B372]"
                />
                <span className="block text-[10px] text-[#A98F89] mt-1">
                  {formatTimeArabic12h(draftClosingTime)}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#C9B3AE] mb-1">
                رسالة الإغلاق التي تظهر للعميل
              </label>
              <input
                type="text"
                value={draftClosedMessage}
                onChange={(e) => setDraftClosedMessage(e.target.value)}
                placeholder="المحل مغلق حالياً، نستقبل الطلبات خلال مواعيد العمل."
                className="w-full px-3.5 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-xs text-[#FAF3EC] placeholder:text-[#A98F89] focus:outline-none focus:border-[#D9B372]"
              />
            </div>
            <p className="text-[11px] text-[#A98F89]">
              يتم الحساب بتوقيت القاهرة ويدعم الفترات الليلية (مثلاً من 12:00 م حتى 2:00 ص).
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#E6D6CF] mb-1.5">
              رابط تقييمات جوجل (Google Reviews)
            </label>
            <input
              type="url"
              dir="ltr"
              value={draftGoogleReviewUrl}
              onChange={(e) => setDraftGoogleReviewUrl(e.target.value)}
              placeholder="https://g.page/r/.../review"
              className="w-full px-4 py-2.5 rounded-2xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-[#FAF3EC] placeholder:text-[#A98F89] focus:outline-none focus:border-[#D9B372]"
            />
            <a
              href={draftGoogleReviewUrl || DEFAULT_STORE_SETTINGS.googleReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-[#E8CE9A] hover:underline mt-2"
            >
              <GoogleGIcon className="w-3.5 h-3.5" />
              <span>تجربة فتح رابط التقييمات على جوجل</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {settingsSaved && (
            <p className="text-xs text-[#6CE0A0]">تم حفظ التغييرات وتحديث المتجر فوراً.</p>
          )}

          <button
            type="submit"
            className="btn-brand-glow px-7 py-3 rounded-full text-sm font-bold text-white cursor-pointer"
          >
            حفظ الإعدادات
          </button>
        </form>
      )}

      {/* Products Tab */}
      {activeTab === 'products' && (
        <div className="rounded-3xl glass-panel overflow-x-auto">
          <table className="w-full text-right border-collapse min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] text-xs font-semibold text-[#C9B3AE]">
                <th className="py-4 px-4">الصنف</th>
                <th className="py-4 px-4">القسم</th>
                <th className="py-4 px-4">السعر</th>
                <th className="py-4 px-4">أزرار الكمية</th>
                <th className="py-4 px-4">الحالة</th>
                <th className="py-4 px-4 text-center">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {products.map((product) => {
                const qtyShown = product.showQuantityOptions !== false;
                return (
                <tr key={product.id} className="hover:bg-white/[0.03]">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3 min-w-[200px]">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#2A0B0E] border border-[#D9B372]/30 shrink-0 flex items-center justify-center">
                        {product.image ? (
                          <img
                            src={normalizeAssetUrl(product.image)}
                            alt={product.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ImagePlus className="w-5 h-5 text-[#A98F89]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#FAF3EC] truncate">
                          {product.name}{' '}
                          {product.isSpicy && (
                            <span className="text-[11px] text-[#FF7B6B] font-medium">· حار</span>
                          )}
                        </p>
                        <p className="text-[11px] text-[#A98F89] truncate max-w-[220px]">
                          {product.unit}
                          {product.discountPercent ? ` · خصم ${product.discountPercent}%` : ''}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-[#DFCCC5]">{product.categoryLabel}</td>
                  <td className="py-3.5 px-4 font-bold text-[#D9B372] tabular-nums">
                    {formatCurrency(product.price)}
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => onToggleProductQuantityOptions(product.id)}
                      className={`text-[11px] font-semibold px-3 py-1 rounded-full border cursor-pointer ${
                        qtyShown
                          ? 'bg-[#D9B372]/20 text-[#E8CE9A] border-[#D9B372]/45'
                          : 'bg-white/[0.05] text-[#A98F89] border-white/[0.1]'
                      }`}
                    >
                      {qtyShown ? 'ظاهرة' : 'مخفية'}
                    </button>
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => onToggleProductStock(product.id)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-full border cursor-pointer ${
                        product.inStock
                          ? 'bg-[#1B8A4E]/20 text-[#63E097] border-[#63E097]/35'
                          : 'bg-[#C93B2B]/20 text-[#FF8578] border-[#FF8578]/35'
                      }`}
                    >
                      {product.inStock ? 'متوفر' : 'غير متوفر'}
                    </button>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditProductModal(product)}
                        aria-label={`تعديل ${product.name}`}
                        title="تعديل الصنف والصورة"
                        className="w-9 h-9 rounded-full hover:bg-[#D9B372]/20 text-[#E8CE9A] inline-flex items-center justify-center cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteProduct(product.id)}
                        aria-label={`حذف ${product.name}`}
                        className="w-9 h-9 rounded-full hover:bg-[#C93B2B]/20 text-[#DFCCC5] hover:text-[#FF8578] inline-flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Standalone 4 Files Tab */}
      {activeTab === 'files' && (
        <div className="rounded-3xl glass-panel p-6 sm:p-8">
          <h2 className="text-xl font-bold text-[#FAF3EC] mb-2">
            نسخة الموقع المستقلة (4 ملفات)
          </h2>
          <p className="text-sm text-[#C9B3AE] mb-6 max-w-2xl leading-relaxed">
            الملفات الأربعة محدّثة بالجنيه المصري ورابط تقييمات جوجل والأيقونات ثلاثية الأبعاد
            والبنر النظيف وحالة تم الاختيار.
          </p>

          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {STANDALONE_FILES.map((file) => (
              <div
                key={file.name}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <FileCode2 className="w-5 h-5 text-[#D9B372] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-mono text-sm font-semibold text-[#FAF3EC]" dir="ltr">
                      {file.name}
                    </p>
                    <p className="text-xs text-[#C9B3AE] mt-0.5">{file.role}</p>
                  </div>
                </div>
                <a
                  href={file.href}
                  download={file.name}
                  className="btn-brand-glow inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold text-white whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>تحميل {file.name}</span>
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Staff Management Tab */}
      {activeTab === 'staff' && (
        <div className="space-y-6">
          {!staffTableReady && (
            <div className="rounded-2xl bg-[#D9B372]/15 border border-[#D9B372]/40 p-4 text-xs text-[#E8CE9A] leading-relaxed">
              لتفعيل حفظ حسابات الاستاف وصلاحيات المدير داخل Supabase، شغّل ملف{' '}
              <strong dir="ltr">supabase/staff_schema.sql</strong> في محرر SQL بلوحة تحكم Supabase.
            </div>
          )}

          {/* Shareable Staff Reception Link */}
          <div className="rounded-3xl glass-panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-[#D9B372]/25">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 text-[#E8CE9A] text-sm font-bold mb-1">
                <Users className="w-4 h-4" />
                <span>رابط صفحة استقبال الطلبات (للاستاف فقط)</span>
              </div>
              <p className="text-xs text-[#C9B3AE] leading-relaxed">
                عند فتح هذا الرابط يظهر للموظف صفحة استقبال وتعديل الطلبات فقط بدون صلاحيات لوحة التحكم.
              </p>
              <p className="mt-2 text-xs text-[#D9B372] truncate font-mono" dir="ltr">
                {staffPortalUrl}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleCopyStaffLink('main')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/[0.08] border border-white/[0.15] hover:bg-white/[0.14] text-xs font-semibold text-[#FAF3EC] cursor-pointer"
              >
                {copiedStaffLink === 'main' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#6CE0A0]" />
                    <span>تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#D9B372]" />
                    <span>نسخ الرابط</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onOpenStaffPortal}
                className="btn-brand-glow inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold text-white cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>فتح صفحة الاستقبال</span>
              </button>
            </div>
          </div>

          {/* Add Staff Form */}
          <form onSubmit={handleCreateStaffSubmit} className="rounded-3xl glass-panel p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#FAF3EC] flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#D9B372]" />
              <span>إضافة موظف استاف جديد</span>
            </h2>

            {staffFeedback && (
              <div
                className={`p-3 rounded-2xl text-xs border leading-relaxed ${
                  staffFeedback.type === 'error'
                    ? 'bg-[#B82520]/25 border-[#FF948A]/40 text-[#FFABA3]'
                    : 'bg-[#1B8A4E]/22 border-[#6CE0A0]/35 text-[#B4F5CE]'
                }`}
              >
                {staffFeedback.text}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">اسم الموظف *</label>
                <input
                  required
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  placeholder="مثال: أحمد الكاشير"
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#2A0B0E] border border-white/[0.12] text-sm text-white focus:outline-none focus:border-[#D9B372]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">حساب الجيميل / الإيميل *</label>
                <input
                  type="email"
                  required
                  dir="ltr"
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                  placeholder="staff@gmail.com"
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#2A0B0E] border border-white/[0.12] text-sm text-right text-white focus:outline-none focus:border-[#D9B372]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">كلمة المرور (8 أحرف+) *</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  dir="ltr"
                  value={staffPassword}
                  onChange={(e) => setStaffPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#2A0B0E] border border-white/[0.12] text-sm text-right text-white focus:outline-none focus:border-[#D9B372]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={staffSaving}
              className="btn-brand-glow inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold text-white disabled:opacity-60 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>{staffSaving ? 'جارٍ الإنشاء...' : 'إنشاء حساب الاستاف'}</span>
            </button>
          </form>

          {/* Staff Accounts List */}
          <div className="rounded-3xl glass-panel p-6 space-y-3">
            <h3 className="text-base font-bold text-[#FAF3EC] mb-2">
              فريق العمل الحالي ({staffAccounts.length})
            </h3>
            {staffAccounts.length === 0 ? (
              <p className="text-sm text-[#C9B3AE] py-8 text-center">
                لم يتم إضافة موظفين بعد. أضف موظفاً بالأعلى ثم أرسل له الرابط.
              </p>
            ) : (
              <div className="space-y-3">
                {staffAccounts.map((member) => {
                  const inviteMsg = `مرحباً ${member.fullName}، رابط صفحة استقبال طلبات ${storeSettings.storeName}:\n${staffPortalUrl}\nحساب الدخول: ${member.email}\n(استلم كلمة المرور بشكل منفصل من المدير)`;
                  return (
                    <div
                      key={member.id}
                      className="rounded-2xl bg-black/25 border border-white/[0.08] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-[#FAF3EC]">{member.fullName}</span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                              member.role === 'admin'
                                ? 'bg-[#D9B372]/20 border-[#D9B372]/40 text-[#E8CE9A]'
                                : 'bg-[#2C82B5]/20 border-[#7AD0FF]/35 text-[#B4E4FF]'
                            }`}
                          >
                            {member.role === 'admin' ? 'مدير' : 'استاف استقبال'}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                              member.isActive
                                ? 'bg-[#1B8A4E]/22 border-[#6CE0A0]/35 text-[#6CE0A0]'
                                : 'bg-[#B82520]/25 border-[#FF948A]/40 text-[#FF948A]'
                            }`}
                          >
                            {member.isActive ? 'مفعل' : 'موقوف'}
                          </span>
                        </div>
                        <p className="text-xs text-[#C9B3AE] mt-1 truncate" dir="ltr">
                          {member.email}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyStaffLink(member.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.07] hover:bg-white/[0.14] text-xs text-[#FAF3EC] cursor-pointer"
                        >
                          {copiedStaffLink === member.id ? (
                            <Check className="w-3.5 h-3.5 text-[#6CE0A0]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 text-[#D9B372]" />
                          )}
                          <span>{copiedStaffLink === member.id ? 'تم النسخ' : 'نسخ الرابط'}</span>
                        </button>
                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(inviteMsg)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1B8A4E]/25 border border-[#6CE0A0]/35 text-xs text-[#B4F5CE]"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>إرسال واتساب</span>
                        </a>
                        {member.role !== 'admin' && (
                          <>
                            <button
                              type="button"
                              onClick={() => onToggleStaffActive(member.id, !member.isActive)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/[0.07] hover:bg-white/[0.14] text-xs text-[#E8CE9A] cursor-pointer"
                            >
                              {member.isActive ? (
                                <>
                                  <UserX className="w-3.5 h-3.5" />
                                  <span>إيقاف</span>
                                </>
                              ) : (
                                <>
                                  <UserCheck className="w-3.5 h-3.5" />
                                  <span>تفعيل</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteStaff(member.id)}
                              aria-label={`حذف ${member.fullName}`}
                              className="w-8 h-8 rounded-full hover:bg-[#C93B2B]/25 text-[#FF948A] inline-flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl glass-panel p-6 anim-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-4">
              <div>
                <p className="text-xs text-[#C9B3AE]">تفاصيل الطلب</p>
                <h3 className="text-2xl font-bold text-[#D9B372] tabular-nums" dir="ltr">
                  {selectedOrder.id}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="إغلاق"
                className="w-9 h-9 rounded-full bg-white/[0.07] hover:bg-white/[0.14] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-sm mb-5">
              <div className="flex justify-between">
                <span className="text-[#C9B3AE]">العميل</span>
                <span className="text-[#FAF3EC] font-medium">{selectedOrder.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#C9B3AE]">الجوال</span>
                <span className="text-[#FAF3EC] tabular-nums" dir="ltr">
                  {selectedOrder.phone}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#C9B3AE]">العنوان</span>
                <span className="text-[#FAF3EC] text-left">
                  {selectedOrder.city} — {selectedOrder.address}
                </span>
              </div>
              {selectedOrder.notes && (
                <div className="pt-2 border-t border-white/[0.08]">
                  <span className="block text-xs text-[#C9B3AE] mb-1">ملاحظات العميل</span>
                  <p className="text-sm text-[#E8CE9A]">{selectedOrder.notes}</p>
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-black/30 border border-white/[0.08] p-4 space-y-2.5 mb-5 text-sm">
              {selectedOrder.items.map((item, idx) => (
                <div key={`${item.productId}-${idx}`} className="flex justify-between gap-3">
                  <div>
                    <p className="text-[#FAF3EC] font-medium">
                      {item.quantity}× {item.name} ({item.sizeLabel})
                    </p>
                    {item.addons.length > 0 && (
                      <p className="text-xs text-[#C9B3AE]">+ {item.addons.join('، ')}</p>
                    )}
                  </div>
                  <span className="tabular-nums text-[#FAF3EC] font-semibold">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
              <div className="pt-2.5 border-t border-white/[0.08] flex justify-between font-bold text-[#D9B372]">
                <span>الإجمالي النهائي</span>
                <span className="tabular-nums">{formatCurrency(selectedOrder.total)}</span>
              </div>
            </div>

            <select
              value={selectedOrder.status}
              onChange={(e) => {
                const next = e.target.value as OrderStatus;
                onUpdateOrderStatus(selectedOrder.id, next);
                setSelectedOrder({ ...selectedOrder, status: next });
              }}
              className="w-full px-4 py-2.5 rounded-full bg-[#2A0B0E] border border-white/[0.15] text-sm text-white focus:outline-none focus:border-[#D9B372] mb-3"
            >
              {(Object.keys(ORDER_STATUS_META) as OrderStatus[]).map((st) => (
                <option key={st} value={st} className="bg-[#23080B]">
                  {ORDER_STATUS_META[st].label}
                </option>
              ))}
            </select>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setPrintingOrder(selectedOrder);
                  setSelectedOrder(null);
                }}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-xs font-semibold text-[#FAF3EC] cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-[#E8CE9A]" />
                <span>طباعة</span>
              </button>
              <a
                href={`tel:${selectedOrder.phone}`}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full bg-[#2C82B5]/25 border border-[#7AD0FF]/30 text-xs font-semibold text-[#B4E4FF]"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>اتصال</span>
              </a>
              <a
                href={formatWhatsAppUrl(
                  selectedOrder.phone,
                  `مرحباً ${selectedOrder.customerName}، معك ${storeSettings.storeName} بخصوص طلبك رقم ${selectedOrder.id} (الإجمالي: ${formatCurrency(selectedOrder.total)}).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full bg-[#1B8A4E]/25 border border-[#6CE0A0]/35 text-xs font-semibold text-[#B4F5CE]"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>واتساب</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Banner Create/Edit Modal */}
      {showBannerForm && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={() => setShowBannerForm(false)}
        >
          <form
            onSubmit={handleSaveBannerForm}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl glass-panel p-6 space-y-3.5 anim-fade-up"
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h3 className="text-xl font-bold text-[#FAF3EC]">
                {editingBannerId ? 'تعديل شريحة البنر' : 'إضافة شريحة بنر'}
              </h3>
              <button
                type="button"
                onClick={() => setShowBannerForm(false)}
                className="w-9 h-9 rounded-full bg-white/[0.07] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">العنوان *</label>
                <input
                  required
                  value={bnTitle}
                  onChange={(e) => setBnTitle(e.target.value)}
                  placeholder="كومبو البرجر"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-[#D9B372]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">كلمة ملوّنة</label>
                <input
                  value={bnHighlight}
                  onChange={(e) => setBnHighlight(e.target.value)}
                  placeholder="الحار"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-[#D9B372]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#E6D6CF] mb-1">وصف مختصر</label>
              <input
                value={bnSubtitle}
                onChange={(e) => setBnSubtitle(e.target.value)}
                placeholder="برجر + بطاطس + مشروب بارد"
                className="w-full px-3.5 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-[#D9B372]"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">نص علوي</label>
                <input
                  value={bnKicker}
                  onChange={(e) => setBnKicker(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-xs text-white focus:outline-none focus:border-[#D9B372]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">شارة العرض</label>
                <input
                  value={bnBadge}
                  onChange={(e) => setBnBadge(e.target.value)}
                  placeholder="خصم 20%"
                  className="w-full px-3 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-xs text-white focus:outline-none focus:border-[#D9B372]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#E6D6CF] mb-1">نص الزر</label>
                <input
                  value={bnCta}
                  onChange={(e) => setBnCta(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-xs text-white focus:outline-none focus:border-[#D9B372]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#E6D6CF] mb-1">صورة البنر (رابط أو رفع من الجهاز) *</label>
              <input
                dir="ltr"
                required
                value={bnImage}
                onChange={(e) => setBnImage(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-xs text-white mb-2 focus:outline-none focus:border-[#D9B372]"
              />
              <label className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.08] border border-white/[0.12] text-xs text-white cursor-pointer">
                <ImagePlus className="w-3.5 h-3.5 text-[#D9B372]" />
                <span>اختر صورة من جهازك</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) readImageAsDataUrl(f, setBnImage);
                  }}
                />
              </label>
            </div>

            <div>
              <label className="block text-xs text-[#E6D6CF] mb-1">ربط بوجبة عند الضغط (اختياري)</label>
              <select
                value={bnLinkedProduct}
                onChange={(e) => setBnLinkedProduct(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#2A0B0E] border border-white/[0.1] text-xs text-white focus:outline-none focus:border-[#D9B372]"
              >
                <option value="">بدون ربط</option>
                <option value="hs-family-tray">صينية حاتي الشيخ الملكية</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="btn-brand-glow w-full py-3 rounded-full text-sm font-bold text-white cursor-pointer"
            >
              حفظ الشريحة
            </button>
          </form>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {showAddProduct && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
          onClick={() => {
            setEditingProduct(null);
            setShowAddProduct(false);
          }}
        >
          <form
            onSubmit={handleCreateProduct}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl glass-panel p-6 space-y-4 anim-fade-up my-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h3 className="text-xl font-bold text-[#FAF3EC]">
                {editingProduct ? 'تعديل الصنف' : 'إضافة صنف جديد'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setShowAddProduct(false);
                }}
                className="w-9 h-9 rounded-full bg-white/[0.07] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Product image preview + upload from device + URL */}
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl overflow-hidden border border-[#D9B372]/45 bg-[#2A0B0E] flex items-center justify-center shrink-0">
                {newImage ? (
                  <img
                    src={normalizeAssetUrl(newImage)}
                    alt="معاينة صورة الصنف"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImagePlus className="w-7 h-7 text-[#A98F89]" />
                )}
              </div>
              <div className="flex-1 min-w-0 space-y-2">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/[0.08] border border-white/[0.14] hover:bg-white/[0.14] text-xs font-semibold text-white cursor-pointer">
                  <ImagePlus className="w-4 h-4 text-[#D9B372]" />
                  <span>رفع صورة الصنف من الجهاز</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        readImageAsDataUrl(f, setNewImage, { maxSize: 800, quality: 0.8 });
                      }
                      e.target.value = '';
                    }}
                  />
                </label>
                {newImage && (
                  <button
                    type="button"
                    onClick={() => setNewImage('')}
                    className="block text-[11px] text-[#FF948A] hover:underline cursor-pointer"
                  >
                    إزالة الصورة
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#E6D6CF] mb-1">
                أو رابط صورة الصنف (URL)
              </label>
              <input
                type="text"
                dir="ltr"
                value={newImage}
                onChange={(e) => setNewImage(e.target.value)}
                placeholder="https://example.com/item.jpg"
                className="w-full px-3.5 py-2 rounded-2xl bg-[#2A0B0E] border border-white/[0.1] text-xs text-white placeholder:text-[#A98F89] focus:outline-none focus:border-[#D9B372]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#E6D6CF] mb-1">اسم الصنف *</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="مثال: برجر مشوي بالجبن"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-[#D9B372]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#E6D6CF] mb-1">القسم</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-2xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-[#D9B372]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                  {categories.length === 0 && <option value="grills">المشويات</option>}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#E6D6CF] mb-1">السعر *</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  placeholder="165"
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-white tabular-nums focus:outline-none focus:border-[#D9B372]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#E6D6CF] mb-1">الوحدة</label>
                <input
                  type="text"
                  value={newUnit}
                  onChange={(e) => setNewUnit(e.target.value)}
                  placeholder="وجبة / ساندوتش"
                  className="w-full px-3.5 py-2 rounded-2xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-[#D9B372]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#E6D6CF] mb-1">خصم % (اختياري)</label>
                <input
                  type="number"
                  min={0}
                  max={99}
                  value={newDiscount}
                  onChange={(e) => setNewDiscount(e.target.value)}
                  placeholder="0"
                  className="w-full px-3.5 py-2 rounded-2xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-white tabular-nums focus:outline-none focus:border-[#D9B372]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#E6D6CF] mb-1">المكونات</label>
              <input
                type="text"
                value={newIngredients}
                onChange={(e) => setNewIngredients(e.target.value)}
                placeholder="لحم أنجوس · شيدر · صوص خاص"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-[#D9B372]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#E6D6CF] mb-1">الوصف</label>
              <textarea
                rows={2}
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="وصف مختصر للصنف..."
                className="w-full px-4 py-2 rounded-2xl bg-[#2A0B0E] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-[#D9B372] resize-none"
              />
            </div>

            <label className="flex items-center justify-between cursor-pointer text-sm text-[#E8E1D9]">
              <span>متوفر للطلب حالياً</span>
              <input
                type="checkbox"
                checked={newInStock}
                onChange={(e) => setNewInStock(e.target.checked)}
                className="accent-[#D9B372] w-4 h-4"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer text-sm text-[#E8E1D9]">
              <span>وجبة حارة (إظهار شارة حار)</span>
              <input
                type="checkbox"
                checked={newSpicy}
                onChange={(e) => setNewSpicy(e.target.checked)}
                className="accent-[#D9B372] w-4 h-4"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer text-sm text-[#E8E1D9]">
              <span>الأكثر طلباً</span>
              <input
                type="checkbox"
                checked={newPopular}
                onChange={(e) => setNewPopular(e.target.checked)}
                className="accent-[#D9B372] w-4 h-4"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer text-sm text-[#E8E1D9]">
              <span>إظهار أزرار الكمية (كيلو / نصف / ربع)</span>
              <input
                type="checkbox"
                checked={newShowQtyOptions}
                onChange={(e) => setNewShowQtyOptions(e.target.checked)}
                className="accent-[#D9B372] w-4 h-4"
              />
            </label>

            <button
              type="submit"
              className="btn-brand-glow w-full py-3 rounded-full text-sm font-bold text-white cursor-pointer"
            >
              {editingProduct ? 'حفظ التعديلات' : 'حفظ وإضافة للقائمة'}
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
