import {
  DEFAULT_CATEGORIES,
  DEFAULT_INLINE_PROMO,
  DEFAULT_PAYMENT_METHODS,
  DEFAULT_QUANTITY_OPTIONS,
  DEFAULT_STORE_SETTINGS,
  INITIAL_BANNERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
} from '../data/catalog';
import {
  BannerSlide,
  CategoryItem,
  InlinePromoConfig,
  Order,
  PaymentMethodConfig,
  Product,
  ProductReview,
  QuantityOption,
  StaffMember,
  StaffRole,
  StoreSettings,
  TrackedOrder,
} from '../types';

export const ORDERS_STORAGE_KEY = 'hayati_alsheikh_orders_v4';
export const PRODUCTS_STORAGE_KEY = 'hayati_alsheikh_products_v5';
export const BANNERS_STORAGE_KEY = 'hayati_alsheikh_banners_v2';
export const SETTINGS_STORAGE_KEY = 'hayati_alsheikh_settings_v3';
export const CATEGORIES_STORAGE_KEY = 'hayati_alsheikh_categories_v2';
export const QUANTITIES_STORAGE_KEY = 'hayati_alsheikh_quantities_v1';
export const PAYMENT_METHODS_STORAGE_KEY = 'hayati_alsheikh_payment_methods_v1';
export const LAST_ORDER_ID_KEY = 'hayati_alsheikh_last_order_id_v1';
export const INLINE_PROMO_STORAGE_KEY = 'hayati_alsheikh_inline_promo_v2';
export const REVIEWS_STORAGE_KEY = 'hayati_alsheikh_reviews_v1';
export const FAVORITES_STORAGE_KEY = 'hayati_alsheikh_favorites_v2';
export const CART_STORAGE_KEY = 'hayati_alsheikh_cart_v5';
const SYNC_CHANNEL_NAME = 'hayati_alsheikh_sync';

export const SUPABASE_PROJECT_URL = 'https://imfyzdpxawlsreoxjzch.supabase.co';
const SUPABASE_DEFAULT_PUBLISHABLE_KEY = 'sb_publishable_-kIB00C1gd_IxrHtZve16A_aPEkWiYx';
const SUPABASE_URL =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || SUPABASE_PROJECT_URL;
const SUPABASE_PUBLISHABLE_KEY =
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ||
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ||
  SUPABASE_DEFAULT_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);

function isJwtKey(key: string): boolean {
  return key.startsWith('eyJ');
}

function supabaseHeaders(
  extra?: Record<string, string>,
  accessToken?: string
): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    apikey: SUPABASE_PUBLISHABLE_KEY,
    ...(extra || {}),
  };
  const bearer = accessToken || (isJwtKey(SUPABASE_PUBLISHABLE_KEY) ? SUPABASE_PUBLISHABLE_KEY : '');
  if (bearer) {
    headers.Authorization = `Bearer ${bearer}`;
  }
  return headers;
}

function supabaseRestBase(): string {
  return `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1`;
}

function supabaseAuthBase(): string {
  return `${SUPABASE_URL.replace(/\/$/, '')}/auth/v1`;
}

function supabaseBase(): string {
  return supabaseRestBase();
}

export type SyncEventType =
  | 'orders_updated'
  | 'products_updated'
  | 'banners_updated'
  | 'settings_updated'
  | 'categories_updated'
  | 'quantities_updated'
  | 'payment_methods_updated'
  | 'inline_promo_updated'
  | 'reviews_updated';

function safeBroadcast(type: SyncEventType) {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(SYNC_CHANNEL_NAME);
      ch.postMessage({ type, at: Date.now() });
      ch.close();
    }
  } catch {
    // ignore
  }
}

export function subscribeToSync(onChange: (type: SyncEventType) => void) {
  const handleStorage = (e: StorageEvent) => {
    if (e.key === ORDERS_STORAGE_KEY) onChange('orders_updated');
    if (e.key === PRODUCTS_STORAGE_KEY) onChange('products_updated');
    if (e.key === BANNERS_STORAGE_KEY) onChange('banners_updated');
    if (e.key === SETTINGS_STORAGE_KEY) onChange('settings_updated');
    if (e.key === CATEGORIES_STORAGE_KEY) onChange('categories_updated');
    if (e.key === QUANTITIES_STORAGE_KEY) onChange('quantities_updated');
    if (e.key === PAYMENT_METHODS_STORAGE_KEY) onChange('payment_methods_updated');
    if (e.key === INLINE_PROMO_STORAGE_KEY) onChange('inline_promo_updated');
    if (e.key === REVIEWS_STORAGE_KEY) onChange('reviews_updated');
  };
  window.addEventListener('storage', handleStorage);

  let channel: BroadcastChannel | null = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channel.onmessage = (event) => {
        if (event?.data?.type) onChange(event.data.type as SyncEventType);
      };
    }
  } catch {
    channel = null;
  }

  return () => {
    window.removeEventListener('storage', handleStorage);
    if (channel) channel.close();
  };
}

export function loadOrders(): Order[] {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(INITIAL_ORDERS));
      return INITIAL_ORDERS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_ORDERS;
  } catch {
    return INITIAL_ORDERS;
  }
}

export function saveOrders(orders: Order[]): void {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    safeBroadcast('orders_updated');
  } catch {
    // ignore
  }
}

export function setLastOrderId(id: string): void {
  try {
    localStorage.setItem(LAST_ORDER_ID_KEY, id);
  } catch {
    // ignore
  }
}

export function getLastOrderId(): string {
  try {
    return localStorage.getItem(LAST_ORDER_ID_KEY) || '';
  } catch {
    return '';
  }
}

export async function persistNewOrder(order: Order): Promise<Order[]> {
  const next = [order, ...loadOrders()];
  saveOrders(next);
  setLastOrderId(order.id);

  if (isSupabaseConfigured) {
    try {
      await fetch(`${supabaseBase()}/orders`, {
        method: 'POST',
        headers: supabaseHeaders({ Prefer: 'return=minimal' }),
        body: JSON.stringify({
          id: order.id,
          customer_name: order.customerName,
          phone: order.phone,
          city: order.city,
          address: order.address,
          payment_method: order.paymentMethod,
          notes: order.notes || '',
          items: order.items,
          subtotal: order.subtotal,
          shipping_fee: order.shippingFee,
          total: order.total,
          status: order.status,
          created_at: order.createdAt,
        }),
      });
    } catch {
      // safely keep local copy when offline or RLS restricts access
    }
  }

  return next;
}

export async function fetchRemoteOrders(accessToken?: string): Promise<Order[] | null> {
  if (!isSupabaseConfigured || !accessToken) return null;
  try {
    const res = await fetch(`${supabaseBase()}/orders?order=created_at.desc&limit=200`, {
      method: 'GET',
      headers: supabaseHeaders(undefined, accessToken),
    });
    if (!res.ok) return null;
    const rows = await res.json();
    if (!Array.isArray(rows)) return null;
    const mapped: Order[] = rows.map((r: Record<string, unknown>) => ({
      id: String(r.id ?? ''),
      customerName: String(r.customer_name ?? ''),
      phone: String(r.phone ?? ''),
      city: String(r.city ?? ''),
      address: String(r.address ?? ''),
      paymentMethod: (r.payment_method as Order['paymentMethod']) || 'cod',
      notes: typeof r.notes === 'string' ? r.notes : '',
      items: Array.isArray(r.items) ? (r.items as Order['items']) : [],
      subtotal: Number(r.subtotal ?? 0),
      shippingFee: Number(r.shipping_fee ?? 0),
      total: Number(r.total ?? 0),
      status: (r.status as Order['status']) || 'pending',
      createdAt: String(r.created_at ?? new Date().toISOString()),
    }));
    saveOrders(mapped);
    return mapped;
  } catch {
    return null;
  }
}

export async function updateRemoteOrderStatus(
  orderId: string,
  status: Order['status'],
  accessToken?: string
): Promise<boolean> {
  if (!isSupabaseConfigured || !accessToken) return false;
  try {
    const res = await fetch(`${supabaseBase()}/orders?id=eq.${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      headers: supabaseHeaders({ Prefer: 'return=minimal' }, accessToken),
      body: JSON.stringify({ status }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function updateRemoteOrderDetails(
  orderId: string,
  patch: Partial<Pick<Order, 'phone' | 'city' | 'address' | 'notes' | 'status'>>,
  accessToken?: string
): Promise<boolean> {
  if (!isSupabaseConfigured || !accessToken) return false;
  try {
    const res = await fetch(`${supabaseBase()}/orders?id=eq.${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      headers: supabaseHeaders({ Prefer: 'return=minimal' }, accessToken),
      body: JSON.stringify(patch),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function deleteRemoteOrder(orderId: string, accessToken?: string): Promise<boolean> {
  if (!isSupabaseConfigured || !accessToken) return false;
  try {
    const res = await fetch(`${supabaseBase()}/orders?id=eq.${encodeURIComponent(orderId)}`, {
      method: 'DELETE',
      headers: supabaseHeaders({ Prefer: 'return=minimal' }, accessToken),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export interface SupabaseAuthResult {
  ok: boolean;
  accessToken?: string;
  userId?: string;
  email?: string;
  fullName?: string;
  needsEmailConfirmation?: boolean;
  error?: string;
}

export async function signInWithSupabase(
  email: string,
  password: string
): Promise<SupabaseAuthResult> {
  if (!isSupabaseConfigured) {
    return { ok: false, error: 'اتصال قاعدة البيانات غير مكتمل.' };
  }
  try {
    const res = await fetch(`${supabaseAuthBase()}/token?grant_type=password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      const msg = String(data.error_description || data.msg || data.message || '');
      if (/invalid login/i.test(msg)) {
        return { ok: false, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' };
      }
      if (/confirm/i.test(msg)) {
        return { ok: false, error: 'يرجى تأكيد البريد الإلكتروني أولاً من بريدك أو من إعدادات Supabase.' };
      }
      return { ok: false, error: msg || 'تعذر تسجيل الدخول حالياً، تأكد من البيانات.' };
    }
    const user = (data.user || {}) as Record<string, unknown>;
    const meta = (user.user_metadata || {}) as Record<string, unknown>;
    return {
      ok: true,
      accessToken: String(data.access_token || ''),
      userId: String(user.id || ''),
      email: String(user.email || email).toLowerCase(),
      fullName: typeof meta.full_name === 'string' && meta.full_name.trim() ? meta.full_name.trim() : '',
    };
  } catch {
    return { ok: false, error: 'تعذر الاتصال بالخادم، تحقق من الإنترنت.' };
  }
}

export async function signUpWithSupabase(
  email: string,
  password: string,
  fullName: string
): Promise<SupabaseAuthResult> {
  if (!isSupabaseConfigured) {
    return { ok: false, error: 'اتصال قاعدة البيانات غير مكتمل.' };
  }
  try {
    const res = await fetch(`${supabaseAuthBase()}/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_PUBLISHABLE_KEY,
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password,
        data: { full_name: fullName.trim() },
      }),
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      const msg = String(data.error_description || data.msg || data.message || '');
      if (/already registered|already exists/i.test(msg)) {
        return { ok: false, error: 'هذا البريد الإلكتروني مسجل مسبقاً.' };
      }
      return { ok: false, error: msg || 'تعذر إنشاء الحساب.' };
    }
    const user = (data.user || data) as Record<string, unknown>;
    const sessionToken = typeof data.access_token === 'string' ? data.access_token : '';
    return {
      ok: true,
      accessToken: sessionToken || undefined,
      userId: String(user.id || ''),
      email: String(user.email || email).toLowerCase(),
      fullName: fullName.trim(),
      needsEmailConfirmation: !sessionToken,
    };
  } catch {
    return { ok: false, error: 'تعذر الاتصال بالخادم.' };
  }
}

export async function signOutFromSupabase(accessToken: string): Promise<void> {
  if (!isSupabaseConfigured || !accessToken) return;
  try {
    await fetch(`${supabaseAuthBase()}/logout`, {
      method: 'POST',
      headers: supabaseHeaders(undefined, accessToken),
    });
  } catch {
    // ignore
  }
}

export interface StaffProfileLookup {
  tableReady: boolean;
  member: StaffMember | null;
}

export async function fetchStaffProfileByEmail(
  email: string,
  accessToken: string
): Promise<StaffProfileLookup> {
  if (!isSupabaseConfigured || !accessToken) return { tableReady: false, member: null };
  try {
    const res = await fetch(
      `${supabaseBase()}/staff_accounts?email=eq.${encodeURIComponent(email.trim().toLowerCase())}&limit=1`,
      {
        method: 'GET',
        headers: supabaseHeaders(undefined, accessToken),
      }
    );
    if (res.status === 404) {
      return { tableReady: false, member: null };
    }
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      if (/does not exist|PGRST205/i.test(txt)) {
        return { tableReady: false, member: null };
      }
      return { tableReady: true, member: null };
    }
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) {
      return { tableReady: true, member: null };
    }
    const r = rows[0] as Record<string, unknown>;
    return {
      tableReady: true,
      member: {
        id: String(r.id ?? ''),
        userId: typeof r.user_id === 'string' ? r.user_id : undefined,
        fullName: String(r.full_name ?? ''),
        email: String(r.email ?? ''),
        role: r.role === 'admin' ? 'admin' : 'staff',
        isActive: r.is_active !== false,
        createdAt: String(r.created_at ?? new Date().toISOString()),
      },
    };
  } catch {
    return { tableReady: false, member: null };
  }
}

export async function claimInitialAdmin(
  fullName: string,
  accessToken: string
): Promise<{ ok: boolean; claimed: boolean; error?: string }> {
  if (!isSupabaseConfigured || !accessToken) return { ok: false, claimed: false };
  try {
    const res = await fetch(`${supabaseBase()}/rpc/claim_initial_admin`, {
      method: 'POST',
      headers: supabaseHeaders(undefined, accessToken),
      body: JSON.stringify({ p_full_name: fullName.trim() || 'المدير' }),
    });
    if (!res.ok) {
      return { ok: false, claimed: false, error: 'تعذر تفعيل صلاحية المدير.' };
    }
    const claimed = await res.json();
    return { ok: true, claimed: Boolean(claimed) };
  } catch {
    return { ok: false, claimed: false };
  }
}

export async function fetchStaffAccounts(
  accessToken: string
): Promise<{ tableReady: boolean; list: StaffMember[] }> {
  if (!isSupabaseConfigured || !accessToken) return { tableReady: false, list: [] };
  try {
    const res = await fetch(`${supabaseBase()}/staff_accounts?order=created_at.desc`, {
      method: 'GET',
      headers: supabaseHeaders(undefined, accessToken),
    });
    if (res.status === 404) return { tableReady: false, list: [] };
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      if (/does not exist|PGRST205/i.test(txt)) return { tableReady: false, list: [] };
      return { tableReady: true, list: [] };
    }
    const rows = await res.json();
    if (!Array.isArray(rows)) return { tableReady: true, list: [] };
    const list: StaffMember[] = rows.map((r: Record<string, unknown>) => ({
      id: String(r.id ?? ''),
      userId: typeof r.user_id === 'string' ? r.user_id : undefined,
      fullName: String(r.full_name ?? ''),
      email: String(r.email ?? ''),
      role: (r.role as StaffRole) === 'admin' ? 'admin' : 'staff',
      isActive: r.is_active !== false,
      createdAt: String(r.created_at ?? new Date().toISOString()),
    }));
    return { tableReady: true, list };
  } catch {
    return { tableReady: false, list: [] };
  }
}

export async function createStaffRecord(
  payload: { fullName: string; email: string; userId?: string; role?: StaffRole },
  accessToken: string
): Promise<{ ok: boolean; member?: StaffMember; error?: string }> {
  if (!isSupabaseConfigured || !accessToken) {
    return { ok: false, error: 'يجب تسجيل الدخول بحساب المدير أولاً.' };
  }
  try {
    const id = `st-${Date.now()}`;
    const res = await fetch(`${supabaseBase()}/staff_accounts`, {
      method: 'POST',
      headers: supabaseHeaders({ Prefer: 'return=representation' }, accessToken),
      body: JSON.stringify({
        id,
        user_id: payload.userId || null,
        full_name: payload.fullName.trim(),
        email: payload.email.trim().toLowerCase(),
        role: payload.role || 'staff',
        is_active: true,
      }),
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      if (/duplicate|unique/i.test(txt)) {
        return { ok: false, error: 'هذا البريد مضاف بالفعل في قائمة الاستاف.' };
      }
      if (/does not exist|PGRST205/i.test(txt)) {
        return { ok: false, error: 'شغّل كود SQL الخاص بنظام الاستاف في Supabase أولاً.' };
      }
      return { ok: false, error: 'تعذر حفظ بيانات الموظف.' };
    }
    const rows = await res.json();
    const r = (Array.isArray(rows) ? rows[0] : rows) as Record<string, unknown>;
    return {
      ok: true,
      member: {
        id: String(r?.id ?? id),
        userId: typeof r?.user_id === 'string' ? r.user_id : payload.userId,
        fullName: String(r?.full_name ?? payload.fullName),
        email: String(r?.email ?? payload.email).toLowerCase(),
        role: r?.role === 'admin' ? 'admin' : 'staff',
        isActive: r?.is_active !== false,
        createdAt: String(r?.created_at ?? new Date().toISOString()),
      },
    };
  } catch {
    return { ok: false, error: 'تعذر الاتصال بقاعدة البيانات.' };
  }
}

export async function toggleStaffActiveRemote(
  id: string,
  isActive: boolean,
  accessToken: string
): Promise<boolean> {
  if (!isSupabaseConfigured || !accessToken) return false;
  try {
    const res = await fetch(`${supabaseBase()}/staff_accounts?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: supabaseHeaders({ Prefer: 'return=minimal' }, accessToken),
      body: JSON.stringify({ is_active: isActive }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function deleteStaffRemote(id: string, accessToken: string): Promise<boolean> {
  if (!isSupabaseConfigured || !accessToken) return false;
  try {
    const res = await fetch(`${supabaseBase()}/staff_accounts?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: supabaseHeaders({ Prefer: 'return=minimal' }, accessToken),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export type SiteStateKey =
  | 'products'
  | 'banners'
  | 'settings'
  | 'categories'
  | 'quantities'
  | 'payment_methods'
  | 'inline_promo';

export interface RemoteSiteState {
  products?: Product[];
  banners?: BannerSlide[];
  settings?: StoreSettings;
  categories?: CategoryItem[];
  quantities?: QuantityOption[];
  payment_methods?: PaymentMethodConfig[];
  inline_promo?: InlinePromoConfig;
}

export async function fetchRemoteSiteState(): Promise<{
  ok: boolean;
  tableReady: boolean;
  state: RemoteSiteState;
}> {
  if (!isSupabaseConfigured) {
    return { ok: false, tableReady: false, state: {} };
  }
  try {
    const res = await fetch(`${supabaseBase()}/site_state?select=key,value`, {
      method: 'GET',
      headers: supabaseHeaders(),
      cache: 'no-store',
    });
    if (res.status === 404) {
      return { ok: false, tableReady: false, state: {} };
    }
    if (!res.ok) {
      return { ok: false, tableReady: true, state: {} };
    }
    const rows = await res.json();
    if (!Array.isArray(rows)) {
      return { ok: false, tableReady: true, state: {} };
    }
    const state: RemoteSiteState = {};
    for (const row of rows) {
      const k = String(row?.key || '') as SiteStateKey;
      const v = row?.value;
      if (k === 'products' && Array.isArray(v)) {
        state.products = v.map((item: Product) => ({
          ...item,
          image: item.image ? normalizeAssetUrl(item.image) : undefined,
        }));
      } else if (k === 'banners' && Array.isArray(v)) {
        state.banners = v.map((slide: BannerSlide) => ({
          ...slide,
          image: normalizeAssetUrl(slide.image),
        }));
      } else if (k === 'settings' && v && typeof v === 'object') {
        const s = v as Partial<StoreSettings>;
        const rawName = typeof s.storeName === 'string' ? s.storeName.trim() : '';
        state.settings = {
          ...DEFAULT_STORE_SETTINGS,
          ...s,
          storeName:
            !rawName || rawName === 'حياتي الشيخ'
              ? DEFAULT_STORE_SETTINGS.storeName
              : rawName,
          logoImage:
            typeof s.logoImage === 'string' && s.logoImage.trim()
              ? normalizeAssetUrl(s.logoImage)
              : DEFAULT_STORE_SETTINGS.logoImage,
          freeShippingThreshold:
            typeof s.freeShippingThreshold === 'number' &&
            Number.isFinite(s.freeShippingThreshold) &&
            s.freeShippingThreshold >= 0
              ? s.freeShippingThreshold
              : DEFAULT_STORE_SETTINGS.freeShippingThreshold,
          shippingFee:
            typeof s.shippingFee === 'number' &&
            Number.isFinite(s.shippingFee) &&
            s.shippingFee >= 0
              ? s.shippingFee
              : DEFAULT_STORE_SETTINGS.shippingFee,
        };
      } else if (k === 'categories' && Array.isArray(v)) {
        state.categories = v.map((cat: CategoryItem) => ({
          ...cat,
          iconImage: cat.iconImage ? normalizeAssetUrl(cat.iconImage) : undefined,
        }));
      } else if (k === 'quantities' && Array.isArray(v)) {
        state.quantities = v;
      } else if (k === 'payment_methods' && Array.isArray(v)) {
        state.payment_methods = v;
      } else if (k === 'inline_promo' && v && typeof v === 'object') {
        const p = v as Partial<InlinePromoConfig>;
        state.inline_promo = {
          ...DEFAULT_INLINE_PROMO,
          ...p,
          image:
            typeof p.image === 'string' && p.image.trim()
              ? normalizeAssetUrl(p.image)
              : DEFAULT_INLINE_PROMO.image,
        };
      }
    }
    return { ok: true, tableReady: true, state };
  } catch {
    return { ok: false, tableReady: true, state: {} };
  }
}

export async function saveRemoteSiteState(
  key: SiteStateKey,
  value: unknown,
  accessToken?: string
): Promise<boolean> {
  if (!isSupabaseConfigured || !accessToken) return false;
  try {
    const res = await fetch(`${supabaseBase()}/site_state`, {
      method: 'POST',
      headers: supabaseHeaders(
        { Prefer: 'resolution=merge-duplicates,return=minimal' },
        accessToken
      ),
      body: JSON.stringify({
        key,
        value,
        updated_at: new Date().toISOString(),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

const LOCAL_ASSET_PATTERN =
  /(?:^|\/)(src\/assets\/[^?#]+|assets\/aistudio\/[^?#]+|pwa-[^/?#]+\.png|apple-touch-icon\.png)([?#].*)?$/;

export function normalizeAssetUrl(url?: string): string {
  const value = (url || '').trim();
  if (!value) return '';
  if (value.startsWith('data:') || value.startsWith('blob:')) {
    return value;
  }
  const base = import.meta.env.BASE_URL || '/';
  if (value.startsWith('http://') || value.startsWith('https://')) {
    try {
      const parsed = new URL(value);
      if (/\/src\/assets\/images\/[^/]+$/.test(parsed.pathname)) {
        const match = parsed.pathname.match(LOCAL_ASSET_PATTERN);
        if (match) {
          return `${base}${match[1]}${parsed.search}${parsed.hash}`;
        }
      }
    } catch {
      // fall through and return original url
    }
    return value;
  }
  const match = value.match(LOCAL_ASSET_PATTERN);
  if (match) {
    return `${base}${match[1]}${match[2] || ''}`;
  }
  if (base !== '/' && value.startsWith(base)) {
    return value;
  }
  return value;
}

export function updateDocumentFavicon(logoUrl: string): void {
  if (typeof document === 'undefined') return;
  const href = normalizeAssetUrl(logoUrl);
  if (!href) return;
  try {
    let icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!icon) {
      icon = document.createElement('link');
      icon.rel = 'icon';
      document.head.appendChild(icon);
    }
    icon.href = href;
    const apple = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
    if (apple) {
      apple.href = href;
    }
  } catch {
    // ignore DOM icon errors
  }
}

export function loadProducts(): Product[] {
  try {
    const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(INITIAL_PRODUCTS));
      return INITIAL_PRODUCTS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_PRODUCTS;
    return parsed.map((item: Product) => {
      const normalized = normalizeAssetUrl(item.image);
      const fallback = INITIAL_PRODUCTS.find((p) => p.id === item.id)?.image;
      return {
        ...item,
        image: normalized || fallback,
      };
    });
  } catch {
    return INITIAL_PRODUCTS;
  }
}

export function saveProducts(products: Product[]): void {
  try {
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    safeBroadcast('products_updated');
  } catch (err) {
    console.warn('تعذر حفظ المنتجات محلياً (ربما مساحة التخزين ممتلئة):', err);
  }
}

export function loadBanners(): BannerSlide[] {
  try {
    const raw = localStorage.getItem(BANNERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(BANNERS_STORAGE_KEY, JSON.stringify(INITIAL_BANNERS));
      return INITIAL_BANNERS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_BANNERS;
    return parsed.map((slide: BannerSlide) => ({
      ...slide,
      image: normalizeAssetUrl(slide.image) || INITIAL_BANNERS[0]?.image || '',
    }));
  } catch {
    return INITIAL_BANNERS;
  }
}

export function saveBanners(banners: BannerSlide[]): void {
  try {
    localStorage.setItem(BANNERS_STORAGE_KEY, JSON.stringify(banners));
    safeBroadcast('banners_updated');
  } catch (err) {
    console.warn('تعذر حفظ البنرات محلياً:', err);
  }
}

export function loadStoreSettings(): StoreSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(DEFAULT_STORE_SETTINGS));
      return DEFAULT_STORE_SETTINGS;
    }
    const parsed = JSON.parse(raw);
    const parsedName = typeof parsed?.storeName === 'string' ? parsed.storeName.trim() : '';
    return {
      storeName:
        !parsedName || parsedName === 'حياتي الشيخ'
          ? DEFAULT_STORE_SETTINGS.storeName
          : parsedName,
      logoImage: typeof parsed?.logoImage === 'string' && parsed.logoImage.trim()
        ? normalizeAssetUrl(parsed.logoImage)
        : DEFAULT_STORE_SETTINGS.logoImage,
      googleReviewUrl: typeof parsed?.googleReviewUrl === 'string' && parsed.googleReviewUrl.trim()
        ? parsed.googleReviewUrl
        : DEFAULT_STORE_SETTINGS.googleReviewUrl,
      whatsappNumber: typeof parsed?.whatsappNumber === 'string'
        ? parsed.whatsappNumber
        : DEFAULT_STORE_SETTINGS.whatsappNumber,
      workingHoursEnabled: typeof parsed?.workingHoursEnabled === 'boolean'
        ? parsed.workingHoursEnabled
        : DEFAULT_STORE_SETTINGS.workingHoursEnabled,
      openingTime: typeof parsed?.openingTime === 'string' && /^\d{2}:\d{2}$/.test(parsed.openingTime)
        ? parsed.openingTime
        : DEFAULT_STORE_SETTINGS.openingTime,
      closingTime: typeof parsed?.closingTime === 'string' && /^\d{2}:\d{2}$/.test(parsed.closingTime)
        ? parsed.closingTime
        : DEFAULT_STORE_SETTINGS.closingTime,
      closedMessage: typeof parsed?.closedMessage === 'string' && parsed.closedMessage.trim()
        ? parsed.closedMessage
        : DEFAULT_STORE_SETTINGS.closedMessage,
      freeShippingThreshold:
        typeof parsed?.freeShippingThreshold === 'number' &&
        Number.isFinite(parsed.freeShippingThreshold) &&
        parsed.freeShippingThreshold >= 0
          ? parsed.freeShippingThreshold
          : DEFAULT_STORE_SETTINGS.freeShippingThreshold,
      shippingFee:
        typeof parsed?.shippingFee === 'number' &&
        Number.isFinite(parsed.shippingFee) &&
        parsed.shippingFee >= 0
          ? parsed.shippingFee
          : DEFAULT_STORE_SETTINGS.shippingFee,
    };
  } catch {
    return DEFAULT_STORE_SETTINGS;
  }
}

export function formatTimeArabic12h(hhmm: string): string {
  const match = /^(\d{2}):(\d{2})$/.exec((hhmm || '').trim());
  if (!match) return hhmm;
  const h24 = Number(match[1]);
  const m = match[2];
  const period = h24 >= 12 ? 'م' : 'ص';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${m} ${period}`;
}

function getCurrentMinutesInCairo(now: Date): number {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Cairo',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);
    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? now.getHours());
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? now.getMinutes());
    return (hour % 24) * 60 + minute;
  } catch {
    return now.getHours() * 60 + now.getMinutes();
  }
}

export function isStoreOpenNow(settings: StoreSettings, now: Date = new Date()): boolean {
  if (!settings.workingHoursEnabled) return true;
  const openMatch = /^(\d{2}):(\d{2})$/.exec((settings.openingTime || '').trim());
  const closeMatch = /^(\d{2}):(\d{2})$/.exec((settings.closingTime || '').trim());
  if (!openMatch || !closeMatch) return true;

  const openMin = Number(openMatch[1]) * 60 + Number(openMatch[2]);
  const closeMin = Number(closeMatch[1]) * 60 + Number(closeMatch[2]);
  if (openMin === closeMin) return true;

  const currentMin = getCurrentMinutesInCairo(now);
  if (openMin < closeMin) {
    return currentMin >= openMin && currentMin < closeMin;
  }
  // Overnight shift (e.g. 12:00 PM to 2:00 AM)
  return currentMin >= openMin || currentMin < closeMin;
}

export function saveStoreSettings(settings: StoreSettings): boolean {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    safeBroadcast('settings_updated');
    return true;
  } catch (err) {
    console.warn('تعذر حفظ الإعدادات محلياً:', err);
    return false;
  }
}

export function loadCategories(): CategoryItem[] {
  try {
    const raw = localStorage.getItem(CATEGORIES_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(DEFAULT_CATEGORIES));
      return DEFAULT_CATEGORIES;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_CATEGORIES;
    return parsed.map((cat: CategoryItem) => ({
      ...cat,
      iconImage: cat.iconImage ? normalizeAssetUrl(cat.iconImage) : undefined,
    }));
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export function saveCategories(categories: CategoryItem[]): void {
  try {
    localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
    safeBroadcast('categories_updated');
  } catch {
    // ignore
  }
}

export function loadPaymentMethods(): PaymentMethodConfig[] {
  try {
    const raw = localStorage.getItem(PAYMENT_METHODS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(PAYMENT_METHODS_STORAGE_KEY, JSON.stringify(DEFAULT_PAYMENT_METHODS));
      return DEFAULT_PAYMENT_METHODS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_PAYMENT_METHODS;
  } catch {
    return DEFAULT_PAYMENT_METHODS;
  }
}

export function savePaymentMethods(methods: PaymentMethodConfig[]): void {
  try {
    localStorage.setItem(PAYMENT_METHODS_STORAGE_KEY, JSON.stringify(methods));
    safeBroadcast('payment_methods_updated');
  } catch {
    // ignore
  }
}

export async function trackOrderByNumber(orderId: string): Promise<TrackedOrder | null> {
  const cleanId = orderId.replace(/\D+/g, '').trim();
  if (!cleanId) return null;

  if (isSupabaseConfigured) {
    try {
      const res = await fetch(`${supabaseBase()}/rpc/track_order`, {
        method: 'POST',
        headers: supabaseHeaders(),
        body: JSON.stringify({ p_order_id: cleanId }),
      });
      if (res.ok) {
        const rows = await res.json();
        const r = (Array.isArray(rows) ? rows[0] : rows) as Record<string, unknown> | undefined;
        if (r && r.id) {
          return {
            id: String(r.id),
            status: (r.status as Order['status']) || 'pending',
            paymentMethod: String(r.payment_method || 'cod'),
            items: Array.isArray(r.items) ? (r.items as Order['items']) : [],
            subtotal: Number(r.subtotal ?? 0),
            shippingFee: Number(r.shipping_fee ?? 0),
            total: Number(r.total ?? 0),
            createdAt: String(r.created_at ?? new Date().toISOString()),
          };
        }
      }
    } catch {
      // fall through to local lookup
    }
  }

  const local = loadOrders().find((o) => o.id === cleanId);
  if (!local) return null;
  return {
    id: local.id,
    status: local.status,
    paymentMethod: local.paymentMethod,
    items: local.items,
    subtotal: local.subtotal,
    shippingFee: local.shippingFee,
    total: local.total,
    createdAt: local.createdAt,
  };
}

export function loadQuantityOptions(): QuantityOption[] {
  try {
    const raw = localStorage.getItem(QUANTITIES_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(QUANTITIES_STORAGE_KEY, JSON.stringify(DEFAULT_QUANTITY_OPTIONS));
      return DEFAULT_QUANTITY_OPTIONS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_QUANTITY_OPTIONS;
  } catch {
    return DEFAULT_QUANTITY_OPTIONS;
  }
}

export function saveQuantityOptions(options: QuantityOption[]): void {
  try {
    localStorage.setItem(QUANTITIES_STORAGE_KEY, JSON.stringify(options));
    safeBroadcast('quantities_updated');
  } catch {
    // ignore
  }
}

export function loadInlinePromo(): InlinePromoConfig {
  try {
    const raw = localStorage.getItem(INLINE_PROMO_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(INLINE_PROMO_STORAGE_KEY, JSON.stringify(DEFAULT_INLINE_PROMO));
      return DEFAULT_INLINE_PROMO;
    }
    const parsed = JSON.parse(raw);
    return {
      enabled: typeof parsed?.enabled === 'boolean' ? parsed.enabled : DEFAULT_INLINE_PROMO.enabled,
      kicker: typeof parsed?.kicker === 'string' ? parsed.kicker : DEFAULT_INLINE_PROMO.kicker,
      title: typeof parsed?.title === 'string' ? parsed.title : DEFAULT_INLINE_PROMO.title,
      subtitle: typeof parsed?.subtitle === 'string' ? parsed.subtitle : DEFAULT_INLINE_PROMO.subtitle,
      ctaText: typeof parsed?.ctaText === 'string' ? parsed.ctaText : DEFAULT_INLINE_PROMO.ctaText,
      image: typeof parsed?.image === 'string' && parsed.image.trim()
        ? normalizeAssetUrl(parsed.image)
        : DEFAULT_INLINE_PROMO.image,
      linkedProductId: typeof parsed?.linkedProductId === 'string' ? parsed.linkedProductId : DEFAULT_INLINE_PROMO.linkedProductId,
    };
  } catch {
    return DEFAULT_INLINE_PROMO;
  }
}

export function saveInlinePromo(promo: InlinePromoConfig): void {
  try {
    localStorage.setItem(INLINE_PROMO_STORAGE_KEY, JSON.stringify(promo));
    safeBroadcast('inline_promo_updated');
  } catch {
    // ignore
  }
}

export function loadReviews(): ProductReview[] {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveReviews(reviews: ProductReview[]): void {
  try {
    localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
    safeBroadcast('reviews_updated');
  } catch {
    // ignore
  }
}

export function computeProductRating(
  productId: string,
  reviews: ProductReview[]
): { average: number; count: number; items: ProductReview[] } {
  const items = reviews.filter((r) => r.productId === productId);
  if (items.length === 0) return { average: 0, count: 0, items: [] };
  const total = items.reduce((sum, r) => sum + Math.max(1, Math.min(5, r.rating)), 0);
  return {
    average: Math.round((total / items.length) * 10) / 10,
    count: items.length,
    items,
  };
}

export function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFavorites(ids: string[]): void {
  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

export function generateOrderId(existingOrders: Order[]): string {
  const used = new Set(existingOrders.map((o) => String(o.id ?? '').trim()));
  const seriesNums = existingOrders
    .map((o) => {
      const digits = String(o.id ?? '').replace(/\D+/g, '');
      const num = digits ? Number(digits) : NaN;
      return Number.isFinite(num) && num >= 300 ? num : NaN;
    })
    .filter((n) => Number.isFinite(n));
  const series300 = seriesNums.filter((n) => n >= 300 && n < 1000);
  let candidate = series300.length > 0 ? Math.max(...series300) + 1 : 300;
  while (used.has(String(candidate))) {
    candidate += 1;
  }
  return String(candidate);
}

export function formatWhatsAppUrl(rawPhone: string, message: string): string {
  let digits = rawPhone.replace(/\D+/g, '');
  if (digits.startsWith('01') && digits.length === 11) {
    digits = `2${digits}`;
  } else if (digits.startsWith('0')) {
    digits = `20${digits.slice(1)}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

let sharedAudioCtx: AudioContext | null = null;

function getSharedAudioContext(): AudioContext | null {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      sharedAudioCtx = new AudioCtx();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

export function unlockOrderAudio(): void {
  const ctx = getSharedAudioContext();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    // Silent warm-up buffer to unlock iOS/Android autoplay policies
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  } catch {
    // ignore
  }
}

function strikeServiceBell(ctx: AudioContext, startTime: number, volume = 0.55): void {
  // Classic brass counter/kitchen service bell harmonic partials
  const baseFreq = 1046.5; // C6
  const partials: Array<{ ratio: number; gain: number; decay: number; type: OscillatorType }> = [
    { ratio: 1.0, gain: 0.65, decay: 1.35, type: 'sine' },
    { ratio: 2.0, gain: 0.42, decay: 0.95, type: 'sine' },
    { ratio: 2.756, gain: 0.34, decay: 0.72, type: 'triangle' },
    { ratio: 4.07, gain: 0.22, decay: 0.48, type: 'sine' },
    { ratio: 5.404, gain: 0.14, decay: 0.32, type: 'sine' },
  ];

  const master = ctx.createGain();
  master.gain.setValueAtTime(volume, startTime);
  master.connect(ctx.destination);

  partials.forEach((p) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = p.type;
    osc.frequency.setValueAtTime(baseFreq * p.ratio, startTime);
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(p.gain, startTime + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + p.decay);
    osc.connect(g);
    g.connect(master);
    osc.start(startTime);
    osc.stop(startTime + p.decay + 0.05);
  });
}

export function playNewOrderChime(): void {
  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return;

    const triggerRing = () => {
      const now = ctx.currentTime + 0.01;
      // Clear double-ring service bell: ترن! .. ترن!
      strikeServiceBell(ctx, now, 0.58);
      strikeServiceBell(ctx, now + 0.32, 0.62);
    };

    if (ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(triggerRing)
        .catch(() => {
          triggerRing();
        });
    } else {
      triggerRing();
    }

    // Gentle vibration feedback on supported mobile devices
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate([160, 100, 220]);
      } catch {
        // ignore vibration permission errors
      }
    }
  } catch {
    // ignore autoplay blocks
  }
}

export function formatCurrency(amount: number): string {
  return `${amount.toLocaleString('ar-EG')} ج.م`;
}

export function formatArabicDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function exportOrdersToCsv(orders: Order[]): void {
  const headers = [
    'رقم الطلب',
    'العميل',
    'الجوال',
    'المدينة',
    'العنوان',
    'الأصناف والتخصيصات',
    'الإجمالي',
    'الحالة',
    'التاريخ',
  ];
  const rows = orders.map((order) => [
    order.id,
    order.customerName,
    order.phone,
    order.city,
    order.address,
    order.items
      .map(
        (i) =>
          `${i.name} [${i.sizeLabel}${i.addons.length ? ` + ${i.addons.join('، ')}` : ''}] × ${i.quantity}`
      )
      .join(' | '),
    String(order.total),
    order.status,
    order.createdAt,
  ]);
  const csv = [headers, ...rows]
    .map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `hayati-alsheikh-orders-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
