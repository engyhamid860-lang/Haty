import { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, ChevronLeft, Clock, ShoppingBag, X } from 'lucide-react';
import {
  ActiveRoute,
  AddonOption,
  AuthSession,
  BannerSlide,
  CartItem,
  CategoryItem,
  FLAT_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  InlinePromoConfig,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentMethodConfig,
  Product,
  ProductCategory,
  QuantityOption,
  SIZE_META,
  SizeOption,
  StaffMember,
  StoreSettings,
} from './types';
import { COMBO_OFFER_PRODUCT } from './data/catalog';
import {
  CART_STORAGE_KEY,
  createStaffRecord,
  deleteRemoteOrder,
  deleteStaffRemote,
  fetchRemoteOrders,
  fetchRemoteSiteState,
  fetchStaffAccounts,
  formatCurrency,
  formatTimeArabic12h,
  generateOrderId,
  isStoreOpenNow,
  isSupabaseConfigured,
  loadBanners,
  loadCategories,
  loadFavorites,
  loadInlinePromo,
  loadOrders,
  loadPaymentMethods,
  loadProducts,
  loadQuantityOptions,
  loadStoreSettings,
  persistNewOrder,
  playNewOrderChime,
  saveBanners,
  saveCategories,
  saveFavorites,
  saveInlinePromo,
  saveOrders,
  savePaymentMethods,
  saveProducts,
  saveQuantityOptions,
  saveRemoteSiteState,
  saveStoreSettings,
  signOutFromSupabase,
  signUpWithSupabase,
  subscribeToSync,
  toggleStaffActiveRemote,
  unlockOrderAudio,
  updateDocumentFavicon,
  updateRemoteOrderDetails,
  updateRemoteOrderStatus,
} from './lib/storage';
import { Navbar } from './components/Navbar';
import { HeroBanner } from './components/HeroBanner';
import { ProductGrid } from './components/ProductGrid';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { OrderTrackingModal } from './components/OrderTrackingModal';
import { InstallPromptBanner } from './components/InstallPromptBanner';
import { AdminDashboard } from './components/AdminDashboard';
import { StaffPortal } from './components/StaffPortal';
import { AuthGate } from './components/AuthGate';
import { Footer } from './components/Footer';
import { SplashScreen } from './components/SplashScreen';
import { SearchPage } from './components/SearchPage';

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function routeFromHash(): ActiveRoute {
  if (window.location.hash === '#admin') return 'admin';
  if (window.location.hash === '#staff') return 'staff';
  return 'store';
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<ActiveRoute>(() => routeFromHash());
  const [authSession, setAuthSession] = useState<AuthSession | null>(null);
  const [staffAccounts, setStaffAccounts] = useState<StaffMember[]>([]);
  const [staffTableReady, setStaffTableReady] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isRefreshingOrders, setIsRefreshingOrders] = useState(false);

  const [products, setProducts] = useState<Product[]>(() => loadProducts());
  const [orders, setOrders] = useState<Order[]>(() => loadOrders());
  const [banners, setBanners] = useState<BannerSlide[]>(() => loadBanners());
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(() => loadStoreSettings());
  const [categories, setCategories] = useState<CategoryItem[]>(() => loadCategories());
  const [quantityOptions, setQuantityOptions] = useState<QuantityOption[]>(() =>
    loadQuantityOptions()
  );
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodConfig[]>(() =>
    loadPaymentMethods()
  );
  const [inlinePromo, setInlinePromo] = useState<InlinePromoConfig>(() => loadInlinePromo());
  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites());
  const [cart, setCart] = useState<CartItem[]>(() => loadCart());

  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [trackingOpen, setTrackingOpen] = useState(false);
  const [trackingOrderId, setTrackingOrderId] = useState<string>('');
  const [cartBumpKey, setCartBumpKey] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showSplash, setShowSplash] = useState<boolean>(
    () => window.location.hash !== '#admin' && window.location.hash !== '#staff'
  );
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowTick(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const storeOpen = useMemo(
    () => isStoreOpenNow(storeSettings, new Date(nowTick)),
    [storeSettings, nowTick]
  );

  const [closedToastOpen, setClosedToastOpen] = useState(false);
  const closedToastTimerRef = useRef<number | null>(null);
  const showClosedToast = () => {
    setClosedToastOpen(true);
    if (closedToastTimerRef.current) window.clearTimeout(closedToastTimerRef.current);
    closedToastTimerRef.current = window.setTimeout(() => {
      setClosedToastOpen(false);
    }, 4000);
  };

  useEffect(() => {
    return () => {
      if (closedToastTimerRef.current) window.clearTimeout(closedToastTimerRef.current);
    };
  }, []);

  const knownOrderIdsRef = useRef<Set<string> | null>(null);
  const [newOrderAlert, setNewOrderAlert] = useState<{
    latestOrder: Order;
    newCount: number;
  } | null>(null);

  const triggerNewOrderAlert = (freshOrders: Order[]) => {
    if (freshOrders.length === 0) return;
    if (soundEnabled) {
      playNewOrderChime();
    }
    const latestOrder = freshOrders[0];
    setNewOrderAlert((prev) => ({
      latestOrder,
      newCount: (prev?.newCount || 0) + freshOrders.length,
    }));
    try {
      if (
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted'
      ) {
        new Notification(`طلب جديد #${latestOrder.id}`, {
          body: `${latestOrder.customerName} — ${latestOrder.total} ج.م`,
        });
      }
    } catch {
      // ignore if browser blocks Notification API
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    saveFavorites(favorites);
  }, [favorites]);

  useEffect(() => {
    updateDocumentFavicon(storeSettings.logoImage);
  }, [storeSettings.logoImage]);

  useEffect(() => {
    if (storeSettings.storeName.trim()) {
      document.title = `${storeSettings.storeName} — أصالة المشويات والطعم الشرقي`;
    }
  }, [storeSettings.storeName]);

  useEffect(() => {
    const unlock = () => {
      unlockOrderAudio();
    };
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const syncRemoteCatalog = async () => {
      const res = await fetchRemoteSiteState();
      if (!active || !res.ok) return;
      const { state } = res;
      if (state.settings) {
        setStoreSettings(state.settings);
        saveStoreSettings(state.settings);
      }
      if (state.products && state.products.length > 0) {
        setProducts(state.products);
        saveProducts(state.products);
      }
      if (state.banners && state.banners.length > 0) {
        setBanners(state.banners);
        saveBanners(state.banners);
      }
      if (state.categories && state.categories.length > 0) {
        setCategories(state.categories);
        saveCategories(state.categories);
      }
      if (state.quantities && state.quantities.length > 0) {
        setQuantityOptions(state.quantities);
        saveQuantityOptions(state.quantities);
      }
      if (state.payment_methods && state.payment_methods.length > 0) {
        setPaymentMethods(state.payment_methods);
        savePaymentMethods(state.payment_methods);
      }
      if (state.inline_promo) {
        setInlinePromo(state.inline_promo);
        saveInlinePromo(state.inline_promo);
      }
    };
    void syncRemoteCatalog();
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        void syncRemoteCatalog();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  useEffect(() => {
    return subscribeToSync((type) => {
      if (type === 'orders_updated') {
        const updated = loadOrders();
        if (activeRoute === 'admin' || activeRoute === 'staff') {
          const prev = knownOrderIdsRef.current;
          if (prev) {
            const added = updated.filter((o) => !prev.has(o.id));
            if (added.length > 0) {
              triggerNewOrderAlert(added);
            }
          }
          knownOrderIdsRef.current = new Set(updated.map((o) => o.id));
        }
        setOrders(updated);
      }
      if (type === 'products_updated') setProducts(loadProducts());
      if (type === 'banners_updated') setBanners(loadBanners());
      if (type === 'settings_updated') setStoreSettings(loadStoreSettings());
      if (type === 'categories_updated') setCategories(loadCategories());
      if (type === 'quantities_updated') setQuantityOptions(loadQuantityOptions());
      if (type === 'payment_methods_updated') setPaymentMethods(loadPaymentMethods());
      if (type === 'inline_promo_updated') setInlinePromo(loadInlinePromo());
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRoute, soundEnabled]);

  useEffect(() => {
    const onHash = () => {
      setActiveRoute(routeFromHash());
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const refreshRemoteOrders = async (alertOnNew = false) => {
    if (!isSupabaseConfigured || !authSession?.accessToken) return;
    setIsRefreshingOrders(true);
    try {
      const remote = await fetchRemoteOrders(authSession.accessToken);
      if (remote) {
        const prev = knownOrderIdsRef.current;
        if (alertOnNew && prev) {
          const added = remote.filter((o) => !prev.has(o.id));
          if (added.length > 0) {
            triggerNewOrderAlert(added);
          }
        }
        knownOrderIdsRef.current = new Set(remote.map((o) => o.id));
        setOrders(remote);
      }
    } finally {
      setIsRefreshingOrders(false);
    }
  };

  useEffect(() => {
    if (
      !isSupabaseConfigured ||
      !authSession?.accessToken ||
      (activeRoute !== 'admin' && activeRoute !== 'staff')
    ) {
      return;
    }
    knownOrderIdsRef.current = new Set(loadOrders().map((o) => o.id));
    void refreshRemoteOrders(false);
    if (activeRoute === 'admin' && authSession.role === 'admin') {
      fetchStaffAccounts(authSession.accessToken).then((res) => {
        setStaffTableReady(res.tableReady);
        setStaffAccounts(res.list);
      });
    }
    const timer = window.setInterval(() => {
      void refreshRemoteOrders(true);
    }, 12000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRoute, authSession?.accessToken, authSession?.role, soundEnabled]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const cartSummaryText = useMemo(
    () =>
      cart
        .map((item) =>
          item.quantity > 1 ? `${item.quantity}× ${item.product.name}` : item.product.name
        )
        .join(' · '),
    [cart]
  );
  const showFloatingCart =
    activeRoute !== 'admin' && activeRoute !== 'staff' && cart.length > 0 && !cartOpen;

  const cartQuantities = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of cart) {
      map[item.product.id] = (map[item.product.id] || 0) + item.quantity;
    }
    return map;
  }, [cart]);

  const visibleProducts = useMemo(() => {
    const base =
      activeRoute === 'offers'
        ? [COMBO_OFFER_PRODUCT, ...products.filter((p) => p.discountPercent || p.isSpicy)]
        : activeRoute === 'favorites'
        ? products.filter((p) => favorites.includes(p.id))
        : products;

    const q = searchQuery.trim().toLowerCase();
    return base.filter((product) => {
      if (activeRoute === 'store' && selectedCategory !== 'all' && product.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.ingredients.toLowerCase().includes(q) ||
        product.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [activeRoute, products, favorites, selectedCategory, searchQuery]);

  const handleNavigate = (route: ActiveRoute, sectionId?: string) => {
    setActiveRoute(route);
    if (route === 'admin') {
      window.location.hash = 'admin';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (route === 'staff') {
      window.location.hash = 'staff';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (window.location.hash === '#admin' || window.location.hash === '#staff') {
      window.history.replaceState(null, '', sectionId ? `#${sectionId}` : '#top');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBannerClick = (slide: BannerSlide) => {
    if (slide.linkedProductId === 'hs-family-tray' || slide.linkedProductId === 'hs-spicy-combo') {
      setSelectedProduct(COMBO_OFFER_PRODUCT);
      return;
    }
    if (slide.linkedProductId) {
      const target = products.find((p) => p.id === slide.linkedProductId);
      if (target) {
        setSelectedProduct(target);
        return;
      }
    }
    document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleToggleFavorite = (productId: string) => {
    setFavorites((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleSaveBanners = (next: BannerSlide[]) => {
    setBanners(next);
    saveBanners(next);
    void saveRemoteSiteState('banners', next, authSession?.accessToken);
  };

  const handleSaveStoreSettings = (next: StoreSettings) => {
    setStoreSettings(next);
    saveStoreSettings(next);
    void saveRemoteSiteState('settings', next, authSession?.accessToken);
  };

  const handleSaveCategories = (next: CategoryItem[]) => {
    setCategories(next);
    saveCategories(next);
    void saveRemoteSiteState('categories', next, authSession?.accessToken);
    if (selectedCategory !== 'all' && !next.some((c) => c.id === selectedCategory)) {
      setSelectedCategory('all');
    }
  };

  const handleSaveQuantityOptions = (next: QuantityOption[]) => {
    setQuantityOptions(next);
    saveQuantityOptions(next);
    void saveRemoteSiteState('quantities', next, authSession?.accessToken);
  };

  const handleSavePaymentMethods = (next: PaymentMethodConfig[]) => {
    setPaymentMethods(next);
    savePaymentMethods(next);
    void saveRemoteSiteState('payment_methods', next, authSession?.accessToken);
  };

  const handleSaveInlinePromo = (next: InlinePromoConfig) => {
    setInlinePromo(next);
    saveInlinePromo(next);
    void saveRemoteSiteState('inline_promo', next, authSession?.accessToken);
  };

  const handleOpenInlinePromo = () => {
    if (inlinePromo.linkedProductId === 'hs-family-tray' || inlinePromo.linkedProductId === 'hs-spicy-combo') {
      setSelectedProduct(COMBO_OFFER_PRODUCT);
      return;
    }
    if (inlinePromo.linkedProductId) {
      const target = products.find((p) => p.id === inlinePromo.linkedProductId);
      if (target) {
        setSelectedProduct(target);
        return;
      }
    }
    setSelectedProduct(COMBO_OFFER_PRODUCT);
  };

  const handleAddCustomized = ({
    product,
    size,
    sizeLabel,
    addons,
    quantity,
    unitPrice,
  }: {
    product: Product;
    size: SizeOption;
    sizeLabel: string;
    addons: AddonOption[];
    quantity: number;
    unitPrice: number;
  }) => {
    if (!isStoreOpenNow(storeSettings)) {
      showClosedToast();
      return;
    }
    const addonKey = addons
      .map((a) => a.id)
      .sort()
      .join(',');
    const cartKey = `${product.id}__${size}__${addonKey}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === cartKey);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          cartKey,
          product,
          selectedSize: size,
          sizeLabel,
          selectedAddons: addons,
          unitPrice,
          quantity,
        },
      ];
    });
    setCartBumpKey((k) => k + 1);
  };

  const handleQuickAdd = (product: Product) => {
    if (!isStoreOpenNow(storeSettings)) {
      showClosedToast();
      return;
    }
    const showQty = product.showQuantityOptions !== false && quantityOptions.length > 0;
    const defaultOpt = showQty
      ? quantityOptions.find((o) => o.extra === 0) ||
        quantityOptions[0] || { id: 'quarter', label: 'ربع كيلو', extra: 0 }
      : { id: 'single', label: product.unit || 'طلب', extra: 0 };
    handleAddCustomized({
      product,
      size: defaultOpt.id,
      sizeLabel: defaultOpt.label,
      addons: [],
      quantity: 1,
      unitPrice: Math.max(10, product.price + (showQty ? defaultOpt.extra : 0)),
    });
  };

  const handleUpdateQty = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (cartKey: string) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const handleSubmitOrder = async (payload: {
    customerName: string;
    phone: string;
    city: string;
    address: string;
    paymentMethod: PaymentMethod;
    notes: string;
  }): Promise<Order> => {
    if (!isStoreOpenNow(storeSettings)) {
      throw new Error(
        storeSettings.closedMessage || 'المحل مغلق حالياً، نستقبل الطلبات خلال مواعيد العمل.'
      );
    }
    const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
    const total = subtotal + shippingFee;

    const order: Order = {
      id: generateOrderId(orders),
      customerName: payload.customerName,
      phone: payload.phone,
      city: payload.city,
      address: payload.address,
      paymentMethod: payload.paymentMethod,
      notes: payload.notes,
      items: cart.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        sizeLabel: item.sizeLabel || SIZE_META[item.selectedSize]?.label || item.selectedSize,
        addons: item.selectedAddons.map((a) => a.label),
        price: item.unitPrice,
        quantity: item.quantity,
      })),
      subtotal,
      shippingFee,
      total,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    const updatedOrders = await persistNewOrder(order);
    setOrders(updatedOrders);
    setCart([]);
    return order;
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) => {
      const next = prev.map((o) => (o.id === orderId ? { ...o, status } : o));
      saveOrders(next);
      return next;
    });
    void updateRemoteOrderStatus(orderId, status, authSession?.accessToken);
  };

  const handleUpdateOrderDetails = (
    orderId: string,
    patch: Partial<Pick<Order, 'phone' | 'city' | 'address' | 'notes' | 'status'>>
  ) => {
    setOrders((prev) => {
      const next = prev.map((o) => (o.id === orderId ? { ...o, ...patch } : o));
      saveOrders(next);
      return next;
    });
    void updateRemoteOrderDetails(orderId, patch, authSession?.accessToken);
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrders((prev) => {
      const next = prev.filter((o) => o.id !== orderId);
      saveOrders(next);
      return next;
    });
    void deleteRemoteOrder(orderId, authSession?.accessToken);
  };

  const handleCreateStaff = async (payload: {
    fullName: string;
    email: string;
    password: string;
  }): Promise<{ ok: boolean; error?: string; notice?: string }> => {
    if (!authSession?.accessToken) {
      return { ok: false, error: 'يجب تسجيل الدخول بحساب المدير أولاً.' };
    }
    const signUp = await signUpWithSupabase(payload.email, payload.password, payload.fullName);
    if (!signUp.ok) {
      return { ok: false, error: signUp.error };
    }
    const record = await createStaffRecord(
      {
        fullName: payload.fullName,
        email: payload.email,
        userId: signUp.userId,
        role: 'staff',
      },
      authSession.accessToken
    );
    if (!record.ok || !record.member) {
      return { ok: false, error: record.error };
    }
    setStaffAccounts((prev) => [record.member!, ...prev]);
    return {
      ok: true,
      notice: signUp.needsEmailConfirmation
        ? 'تم إضافة الموظف! إذا كان تأكيد البريد مفعّلاً في Supabase، اطلب منه تأكيد الإيميل أو عطّل Confirm email من Authentication.'
        : 'تم إنشاء حساب الاستاف بنجاح! يمكنك الآن نسخ الرابط وإرساله له.',
    };
  };

  const handleToggleStaffActive = (id: string, nextActive: boolean) => {
    setStaffAccounts((prev) => prev.map((m) => (m.id === id ? { ...m, isActive: nextActive } : m)));
    if (authSession?.accessToken) {
      void toggleStaffActiveRemote(id, nextActive, authSession.accessToken);
    }
  };

  const handleDeleteStaff = (id: string) => {
    setStaffAccounts((prev) => prev.filter((m) => m.id !== id));
    if (authSession?.accessToken) {
      void deleteStaffRemote(id, authSession.accessToken);
    }
  };

  const handleLogout = () => {
    if (authSession?.accessToken) {
      void signOutFromSupabase(authSession.accessToken);
    }
    setAuthSession(null);
    setStaffAccounts([]);
  };

  const handleAddProduct = (productData: Omit<Product, 'id'>) => {
    const newProduct: Product = { ...productData, id: `hs-${Date.now()}` };
    setProducts((prev) => {
      const next = [newProduct, ...prev];
      saveProducts(next);
      void saveRemoteSiteState('products', next, authSession?.accessToken);
      return next;
    });
  };

  const handleUpdateProduct = (updatedProduct: Product) => {
    setProducts((prev) => {
      const next = prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p));
      saveProducts(next);
      void saveRemoteSiteState('products', next, authSession?.accessToken);
      return next;
    });
  };

  const handleToggleProductStock = (productId: string) => {
    setProducts((prev) => {
      const next = prev.map((p) => (p.id === productId ? { ...p, inStock: !p.inStock } : p));
      saveProducts(next);
      void saveRemoteSiteState('products', next, authSession?.accessToken);
      return next;
    });
  };

  const handleToggleProductQuantityOptions = (productId: string) => {
    setProducts((prev) => {
      const next = prev.map((p) =>
        p.id === productId ? { ...p, showQuantityOptions: p.showQuantityOptions === false } : p
      );
      saveProducts(next);
      void saveRemoteSiteState('products', next, authSession?.accessToken);
      return next;
    });
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => {
      const next = prev.filter((p) => p.id !== productId);
      saveProducts(next);
      void saveRemoteSiteState('products', next, authSession?.accessToken);
      return next;
    });
  };

  const sectionTitle =
    activeRoute === 'offers'
      ? 'العروض والوجبات الحارة'
      : activeRoute === 'favorites'
      ? 'وجباتك المفضلة'
      : 'الأكثر طلباً الآن';

  return (
    <div className="min-h-screen flex flex-col text-[#FAF3EC]">
      {showSplash && (
        <SplashScreen storeSettings={storeSettings} onFinish={() => setShowSplash(false)} />
      )}
      {activeRoute !== 'admin' && activeRoute !== 'staff' && (
        <InstallPromptBanner storeSettings={storeSettings} />
      )}
      <Navbar
        activeRoute={activeRoute}
        storeSettings={storeSettings}
        cartCount={cartCount}
        cartBumpKey={cartBumpKey}
        onNavigate={handleNavigate}
        onOpenCart={() => setCartOpen(true)}
      />

      {newOrderAlert && (activeRoute === 'admin' || activeRoute === 'staff') && (
        <div
          role="alert"
          aria-live="assertive"
          className="fixed top-4 inset-x-4 z-[90] flex justify-center pointer-events-none anim-fade-up"
        >
          <div className="pointer-events-auto w-full max-w-md rounded-2xl bg-[#2A090C]/98 border border-[#D9B372] shadow-2xl px-4 py-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#D9B372]/20 border border-[#D9B372]/50 text-[#E8CE9A] flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5 animate-bounce" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-[#E8CE9A] leading-tight">
                {newOrderAlert.newCount > 1
                  ? `وصل ${newOrderAlert.newCount} طلبات جديدة!`
                  : 'وصل طلب جديد الآن!'}
              </p>
              <p className="text-xs text-[#FAF3EC] truncate mt-0.5">
                طلب رقم{' '}
                <strong className="tabular-nums text-[#E8CE9A]" dir="ltr">
                  {newOrderAlert.latestOrder.id}
                </strong>{' '}
                — {newOrderAlert.latestOrder.customerName} ({newOrderAlert.latestOrder.total} ج.م)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setNewOrderAlert(null)}
              aria-label="إغلاق التنبيه"
              className="px-2.5 py-1.5 rounded-full bg-[#D9B372] text-[#240608] text-[11px] font-bold shrink-0 cursor-pointer hover:bg-[#E8CE9A]"
            >
              تمام
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">
        {activeRoute === 'admin' ? (
          !authSession ? (
            <AuthGate
              mode="admin"
              storeSettings={storeSettings}
              onAuthenticated={(session) => setAuthSession(session)}
              onBackToStore={() => handleNavigate('store', 'top')}
            />
          ) : authSession.role !== 'admin' ? (
            <section className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
              <div className="rounded-3xl glass-panel p-8 space-y-4">
                <h1 className="text-xl font-bold text-[#FAF3EC]">
                  هذه الصفحة مخصصة للمدير فقط
                </h1>
                <p className="text-sm text-[#C9B3AE]">
                  حسابك مسجّل كـ «استاف استقبال الطلبات» ولا يملك صلاحية فتح لوحة التحكم الكاملة.
                </p>
                <div className="flex flex-col gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => handleNavigate('staff')}
                    className="btn-brand-glow w-full py-3 rounded-full text-sm font-bold text-white cursor-pointer"
                  >
                    فتح صفحة استقبال الطلبات
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full py-2.5 rounded-full bg-white/[0.08] text-xs font-semibold text-[#FAF3EC] cursor-pointer"
                  >
                    تسجيل الخروج
                  </button>
                </div>
              </div>
            </section>
          ) : (
            <AdminDashboard
              session={authSession}
              orders={orders}
              products={products}
              banners={banners}
              categories={categories}
              quantityOptions={quantityOptions}
              inlinePromo={inlinePromo}
              storeSettings={storeSettings}
              staffAccounts={staffAccounts}
              staffTableReady={staffTableReady}
              soundEnabled={soundEnabled}
              isRefreshing={isRefreshingOrders}
              onToggleSound={() => setSoundEnabled((prev) => !prev)}
              onRefreshOrders={() => void refreshRemoteOrders(false)}
              onOpenStaffPortal={() => handleNavigate('staff')}
              onCreateStaff={handleCreateStaff}
              onToggleStaffActive={handleToggleStaffActive}
              onDeleteStaff={handleDeleteStaff}
              onLogout={handleLogout}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onDeleteOrder={handleDeleteOrder}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onToggleProductStock={handleToggleProductStock}
              onToggleProductQuantityOptions={handleToggleProductQuantityOptions}
              onDeleteProduct={handleDeleteProduct}
              onSaveBanners={handleSaveBanners}
              onSaveCategories={handleSaveCategories}
              onSaveQuantityOptions={handleSaveQuantityOptions}
              paymentMethods={paymentMethods}
              onSavePaymentMethods={handleSavePaymentMethods}
              onSaveInlinePromo={handleSaveInlinePromo}
              onSaveStoreSettings={handleSaveStoreSettings}
              onBackToStore={() => handleNavigate('store', 'top')}
            />
          )
        ) : activeRoute === 'staff' ? (
          !authSession ? (
            <AuthGate
              mode="staff"
              storeSettings={storeSettings}
              onAuthenticated={(session) => setAuthSession(session)}
              onBackToStore={() => handleNavigate('store', 'top')}
            />
          ) : (
            <StaffPortal
              session={authSession}
              orders={orders}
              storeSettings={storeSettings}
              soundEnabled={soundEnabled}
              isRefreshing={isRefreshingOrders}
              onToggleSound={() => setSoundEnabled((prev) => !prev)}
              onRefresh={() => void refreshRemoteOrders(false)}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onUpdateOrderDetails={handleUpdateOrderDetails}
              onBackToAdmin={
                authSession.role === 'admin' ? () => handleNavigate('admin') : undefined
              }
              onLogout={handleLogout}
            />
          )
        ) : (
          <>
            {activeRoute === 'store' && (
              <HeroBanner
                banners={banners}
                categories={categories}
                selectedCategory={selectedCategory}
                searchQuery={searchQuery}
                onSelectCategory={setSelectedCategory}
                onSearchChange={setSearchQuery}
                onOpenSearch={() => setSearchOpen(true)}
                onBannerClick={handleBannerClick}
              />
            )}

            <ProductGrid
              title={sectionTitle}
              products={visibleProducts}
              categories={categories}
              inlinePromo={inlinePromo}
              favorites={favorites}
              cartQuantities={cartQuantities}
              selectedCategory={selectedCategory}
              showInlineOffer={activeRoute === 'store' && selectedCategory === 'all' && !searchQuery.trim()}
              onOpenOfferBanner={handleOpenInlinePromo}
              onResetFilters={() => {
                setSelectedCategory('all');
                setSearchQuery('');
                if (activeRoute !== 'store') setActiveRoute('store');
              }}
              onToggleFavorite={handleToggleFavorite}
              onQuickAdd={handleQuickAdd}
              onOpenCart={() => setCartOpen(true)}
              onSelectProduct={setSelectedProduct}
            />
          </>
        )}
      </main>

      <Footer
        storeSettings={storeSettings}
        hasFloatingCart={showFloatingCart}
        onNavigate={handleNavigate}
      />

      <ProductModal
        product={selectedProduct}
        quantityOptions={quantityOptions}
        inCartCount={selectedProduct ? cartQuantities[selectedProduct.id] || 0 : 0}
        googleReviewUrl={storeSettings.googleReviewUrl}
        isFavorite={selectedProduct ? favorites.includes(selectedProduct.id) : false}
        onToggleFavorite={handleToggleFavorite}
        onClose={() => setSelectedProduct(null)}
        onOpenCart={() => setCartOpen(true)}
        onAddCustomized={handleAddCustomized}
      />

      <SearchPage
        isOpen={searchOpen}
        products={products}
        categories={categories}
        cartQuantities={cartQuantities}
        initialQuery={searchQuery}
        onClose={() => setSearchOpen(false)}
        onQueryChange={setSearchQuery}
        onQuickAdd={handleQuickAdd}
        onOpenCart={() => setCartOpen(true)}
        onSelectProduct={setSelectedProduct}
      />

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        paymentMethods={paymentMethods}
        storeSettings={storeSettings}
        storeOpen={storeOpen}
        onStoreClosedClick={showClosedToast}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onTrackOrder={(orderId) => {
          setTrackingOrderId(orderId);
          setTrackingOpen(true);
        }}
        onSubmitOrder={handleSubmitOrder}
      />

      <OrderTrackingModal
        isOpen={trackingOpen}
        initialOrderId={trackingOrderId}
        paymentMethods={paymentMethods}
        onClose={() => setTrackingOpen(false)}
      />

      {showFloatingCart && (
        <div
          role="region"
          aria-label="ملخص الطلبات المختارة"
          className="fixed bottom-[82px] md:bottom-5 inset-x-4 z-[38] flex justify-center pointer-events-none"
        >
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="pointer-events-auto w-full max-w-md rounded-2xl bg-[#2A090C]/95 backdrop-blur-md border border-[#D9B372]/55 shadow-2xl px-3.5 py-2.5 flex items-center gap-3 text-right cursor-pointer transition-transform duration-200 hover:scale-[1.01] active:scale-[0.99] anim-fade-up"
          >
            <div className="relative w-9 h-9 rounded-full bg-[#D9B372] text-[#240608] flex items-center justify-center shrink-0 shadow-sm">
              <ShoppingBag className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FAF3EC] text-[#240608] text-[10px] font-bold tabular-nums inline-flex items-center justify-center leading-none border border-[#240608]/20">
                {cartCount}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-[#FAF3EC] truncate leading-snug">
                {cartSummaryText}
              </p>
              <p className="text-[11px] font-semibold text-[#E8CE9A] tabular-nums leading-tight mt-0.5">
                {cartCount === 1 ? 'طلب واحد' : `${cartCount} طلبات`} · {formatCurrency(cartTotal)}
              </p>
            </div>
            <span className="inline-flex items-center gap-0.5 px-3 py-1.5 rounded-full bg-[#D9B372]/20 border border-[#D9B372]/55 text-[11px] font-bold text-[#E8CE9A] shrink-0 whitespace-nowrap">
              <span>عرض السلة</span>
              <ChevronLeft className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      )}

      {closedToastOpen && activeRoute !== 'admin' && activeRoute !== 'staff' && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed ${
            showFloatingCart ? 'bottom-[152px] md:bottom-[86px]' : 'bottom-[82px] md:bottom-6'
          } inset-x-4 z-[85] flex justify-center pointer-events-none`}
        >
          <div className="pointer-events-auto max-w-sm w-full rounded-2xl bg-[#2A090C]/95 backdrop-blur-md border border-[#FF948A]/45 shadow-2xl px-3.5 py-2.5 flex items-center gap-2.5 anim-fade-up">
            <div className="w-8 h-8 rounded-full bg-[#B82520]/30 border border-[#FF948A]/40 text-[#FFD0CB] flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-[#FFD0CB] leading-tight">
                المحل مغلق حالياً
              </p>
              <p className="text-[11px] text-[#E8CE9A] leading-snug truncate">
                مواعيد العمل: {formatTimeArabic12h(storeSettings.openingTime)} —{' '}
                {formatTimeArabic12h(storeSettings.closingTime)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setClosedToastOpen(false)}
              aria-label="إغلاق الرسالة"
              className="w-6 h-6 rounded-full bg-white/[0.08] text-[#FAF3EC] inline-flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
