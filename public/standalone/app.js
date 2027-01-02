/*
 * حاتي الشيخ — app.js (النسخة المستقلة المكونة من 4 ملفات)
 * عملة الجنيه المصري (ج.م) · تقييمات خارجية عبر جوجل · متزامنة عبر localStorage + BroadcastChannel.
 */
const SUPABASE_CONFIG = {
  url: "https://imfyzdpxawlsreoxjzch.supabase.co",
  publishableKey: "sb_publishable_-kIB00C1gd_IxrHtZve16A_aPEkWiYx",
};

const ORDERS_KEY = "hayati_alsheikh_orders_v4";
const BANNERS_KEY = "hayati_alsheikh_banners_v1";
const SETTINGS_KEY = "hayati_alsheikh_settings_v3";
const CATEGORIES_KEY = "hayati_alsheikh_categories_v2";
const QUANTITIES_KEY = "hayati_alsheikh_quantities_v1";
const INLINE_PROMO_KEY = "hayati_alsheikh_inline_promo_v1";
const CART_KEY = "hayati_alsheikh_cart_standalone_v4";
const FAVS_KEY = "hayati_alsheikh_favorites_v1";
const DEFAULT_LOGO = "/assets/aistudio/images_334da44e.png";
const DEFAULT_GOOGLE_REVIEW_URL =
  "https://www.google.com/search?q=%D8%AD%D8%A7%D8%AA%D9%8A+%D8%A7%D9%84%D8%B4%D9%8A%D8%AE+reviews";
const FREE_SHIPPING = 500;
const SHIPPING_FEE = 35;

const DEFAULT_QUANTITIES = [
  { id: "kilo", label: "كيلو", extra: 260 },
  { id: "half", label: "نصف كيلو", extra: 120 },
  { id: "quarter", label: "ربع كيلو", extra: 0 },
  { id: "eighth", label: "1/8 كيلو", extra: -45 },
];

const DEFAULT_INLINE_PROMO = {
  enabled: true,
  kicker: "عرض خاص لفترة محدودة",
  title: "كومبو البرجر الحار · خصم 20%",
  subtitle: "برجر حار + بطاطس مقرمشة + مشروب بارد",
  ctaText: "اطلب العرض",
  image: "/src/assets/images/hero_spicy_combo_1798687096711.jpg",
  linkedProductId: "hs-spicy-combo",
};

const DEFAULT_CATEGORIES = [
  { id: "grills", label: "المشويات", iconKey: "grills", customImage: "" },
  { id: "meals", label: "الوجبات", iconKey: "meals", customImage: "" },
  { id: "plates", label: "الأطباق", iconKey: "plates", customImage: "" },
  { id: "tajines", label: "الطواجن", iconKey: "tajines", customImage: "" },
  { id: "sandwiches", label: "السندوشات", iconKey: "sandwiches", customImage: "" },
  { id: "soups", label: "الشورب والسلطات", iconKey: "soups", customImage: "" },
  { id: "trays", label: "الصواني", iconKey: "trays", customImage: "" },
  { id: "chicken", label: "الفراخ", iconKey: "chicken", customImage: "" },
  { id: "pigeon", label: "الحمام والموزة", iconKey: "pigeon", customImage: "" },
  { id: "kawarea", label: "الكوارع", iconKey: "kawarea", customImage: "" },
  { id: "waraq", label: "ركن الورق", iconKey: "waraq", customImage: "" },
];

const CAT_ICON_PRESETS = [
  ["grills", "المشويات"],
  ["meals", "الوجبات"],
  ["plates", "الأطباق"],
  ["tajines", "الطواجن"],
  ["sandwiches", "السندوشات"],
  ["soups", "الشورب والسلطات"],
  ["trays", "الصواني"],
  ["chicken", "الفراخ"],
  ["pigeon", "الحمام والموزة"],
  ["kawarea", "الكوارع"],
  ["waraq", "ركن الورق"],
];

const CAT_ICON_SVGS = {
  grills: `<svg viewBox="0 0 48 48" fill="none" class="svg-3d-cat" aria-hidden="true"><defs><linearGradient id="sgm" x1="12" y1="10" x2="36" y2="34" gradientUnits="userSpaceOnUse"><stop stop-color="#B85328"/><stop offset="0.55" stop-color="#7C2912"/><stop offset="1" stop-color="#431309"/></linearGradient><linearGradient id="sge" x1="10" y1="36" x2="38" y2="41" gradientUnits="userSpaceOnUse"><stop stop-color="#FFBA5A"/><stop offset="0.5" stop-color="#E6522A"/><stop offset="1" stop-color="#8F1915"/></linearGradient></defs><ellipse cx="24" cy="42.5" rx="14" ry="2.5" fill="#000" opacity="0.45"/><path d="M10 38.5C14 35.5 34 35.5 38 38.5C35 41.2 13 41.2 10 38.5Z" fill="url(#sge)"/><path d="M9.5 34.5L39.5 8.5" stroke="#E8CE9A" stroke-width="2.4" stroke-linecap="round"/><circle cx="8.8" cy="35.1" r="2.1" stroke="#D9B372" stroke-width="1.6"/><rect x="13" y="21.5" width="9.5" height="6.2" rx="3" transform="rotate(-41 13 21.5)" fill="url(#sgm)"/><rect x="20.2" y="15.2" width="9.5" height="6.2" rx="3" transform="rotate(-41 20.2 15.2)" fill="url(#sgm)"/><rect x="27.5" y="9.2" width="8.5" height="5.8" rx="2.9" transform="rotate(-41 27.5 9.2)" fill="#C9642A"/></svg>`,
  meals: `<svg viewBox="0 0 48 48" fill="none" class="svg-3d-cat" aria-hidden="true"><defs><linearGradient id="smt" x1="6" y1="14" x2="42" y2="38" gradientUnits="userSpaceOnUse"><stop stop-color="#4A1418"/><stop offset="1" stop-color="#24080A"/></linearGradient><linearGradient id="smr" x1="6" y1="14" x2="42" y2="36" gradientUnits="userSpaceOnUse"><stop stop-color="#F2D7A0"/><stop offset="1" stop-color="#A87F3D"/></linearGradient></defs><ellipse cx="24" cy="41.5" rx="16.5" ry="2.6" fill="#000" opacity="0.45"/><rect x="6" y="13.5" width="36" height="25" rx="5.5" fill="url(#smt)" stroke="url(#smr)" stroke-width="2"/><path d="M23 15V37M23 25.5H40.5" stroke="#D9B372" stroke-width="1.4" stroke-opacity="0.55"/><rect x="9.5" y="18" width="10.2" height="3.6" rx="1.8" fill="#B54D22"/><rect x="9.5" y="23.2" width="10.2" height="3.6" rx="1.8" fill="#9E3A18"/><rect x="9.5" y="28.4" width="10.2" height="3.6" rx="1.8" fill="#7D2912"/><path d="M26 23.5C26 19.2 29 17.5 32.5 17.5C36 17.5 38.5 19.2 38.5 23.5H26Z" fill="#E8CE9A"/><ellipse cx="32.2" cy="31.5" rx="5.2" ry="3.2" fill="#52B862"/></svg>`,
  plates: `<svg viewBox="0 0 48 48" fill="none" class="svg-3d-cat" aria-hidden="true"><defs><radialGradient id="spld" cx="38%" cy="28%" r="72%"><stop stop-color="#FAF0DC"/><stop offset="0.52" stop-color="#D9B372"/><stop offset="1" stop-color="#856128"/></radialGradient><linearGradient id="splb" x1="5" y1="31" x2="43" y2="37" gradientUnits="userSpaceOnUse"><stop stop-color="#F2D9A6"/><stop offset="0.5" stop-color="#D9B372"/><stop offset="1" stop-color="#7C5923"/></linearGradient></defs><ellipse cx="24" cy="41.5" rx="16.5" ry="2.6" fill="#000" opacity="0.45"/><circle cx="24" cy="12" r="2.8" fill="url(#spld)"/><rect x="22.4" y="13.8" width="3.2" height="2.4" rx="1" fill="#A67D38"/><path d="M9.5 31C9.5 21.8 16 15.5 24 15.5C32 15.5 38.5 21.8 38.5 31H9.5Z" fill="url(#spld)"/><path d="M5.5 32.5C5.5 31.2 6.6 30.2 7.9 30.2H40.1C41.4 30.2 42.5 31.2 42.5 32.5C42.5 35 39.2 36.8 35.5 36.8H12.5C8.8 36.8 5.5 35 5.5 32.5Z" fill="url(#splb)"/></svg>`,
  tajines: `<svg viewBox="0 0 48 48" fill="none" class="svg-3d-cat" aria-hidden="true"><defs><linearGradient id="stjc" x1="8" y1="22" x2="40" y2="39" gradientUnits="userSpaceOnUse"><stop stop-color="#E07B4A"/><stop offset="0.55" stop-color="#A64120"/><stop offset="1" stop-color="#5C1D0D"/></linearGradient><radialGradient id="stjs" cx="45%" cy="40%" r="60%"><stop stop-color="#FF9642"/><stop offset="0.6" stop-color="#A8241C"/><stop offset="1" stop-color="#5A0F0E"/></radialGradient></defs><ellipse cx="24" cy="41.8" rx="15" ry="2.6" fill="#000" opacity="0.45"/><path d="M9.5 27.5H6.8C5.8 27.5 5.2 28.5 5.6 29.5L7.2 32H10.5M38.5 27.5H41.2C42.2 27.5 42.8 28.5 42.4 29.5L40.8 32H37.5" stroke="#B84B26" stroke-width="2.8" stroke-linecap="round"/><path d="M8.5 24.5H39.5L36.2 36.2C35.6 38.2 33.8 39.5 31.8 39.5H16.2C14.2 39.5 12.4 38.2 11.8 36.2L8.5 24.5Z" fill="url(#stjc)"/><ellipse cx="24" cy="24.5" rx="15.8" ry="4.5" fill="#C9592E"/><ellipse cx="24" cy="24.3" rx="13.2" ry="3.2" fill="url(#stjs)"/><ellipse cx="24" cy="24.6" rx="2.2" ry="1" fill="#5EC96C"/></svg>`,
  sandwiches: `<svg viewBox="0 0 48 48" fill="none" class="svg-3d-cat" aria-hidden="true"><defs><linearGradient id="sswb" x1="8" y1="16" x2="40" y2="34" gradientUnits="userSpaceOnUse"><stop stop-color="#F2C882"/><stop offset="0.6" stop-color="#C98A3E"/><stop offset="1" stop-color="#7C4818"/></linearGradient></defs><ellipse cx="24" cy="41.5" rx="15" ry="2.6" fill="#000" opacity="0.45"/><path d="M8.5 29.5C8.5 20 15.5 14.5 25.5 14.5C34.5 14.5 40 19.5 40 27C40 31.8 36 35 30 35H14C10.8 35 8.5 32.5 8.5 29.5Z" fill="url(#sswb)"/><path d="M10.5 26.5C13.5 24 16.5 28 20 25.5C23.5 23 27 27.5 30.5 25C33.5 22.8 36.2 25.5 38 25" stroke="#53C46C" stroke-width="3.2" stroke-linecap="round"/><rect x="12" y="26.5" width="24" height="4.8" rx="2.4" fill="#7D2912"/><path d="M9.5 29.5C9.5 33.8 14 36.5 24 36.5C34 36.5 38.5 33.8 38.5 29.5C33 31.5 15 31.5 9.5 29.5Z" fill="#B5752E"/></svg>`,
  soups: `<svg viewBox="0 0 48 48" fill="none" class="svg-3d-cat" aria-hidden="true"><defs><linearGradient id="sspb" x1="8" y1="22" x2="40" y2="39" gradientUnits="userSpaceOnUse"><stop stop-color="#8F1E22"/><stop offset="0.6" stop-color="#5C1013"/><stop offset="1" stop-color="#32080A"/></linearGradient><radialGradient id="sspr" cx="42%" cy="40%" r="60%"><stop stop-color="#FFE18A"/><stop offset="0.7" stop-color="#D9982B"/><stop offset="1" stop-color="#945912"/></radialGradient></defs><ellipse cx="24" cy="41.8" rx="13.5" ry="2.5" fill="#000" opacity="0.45"/><path d="M31 20L38.5 9.5" stroke="#E8CE9A" stroke-width="2.8" stroke-linecap="round"/><path d="M13 21C10 17.5 11.5 13 15.5 12.5C18.5 12.2 20 16.5 18 20.5" fill="#4FC263"/><path d="M8.5 22.5H39.5C39.2 31.8 33.8 38.5 24 38.5C14.2 38.5 8.8 31.8 8.5 22.5Z" fill="url(#sspb)" stroke="#D9B372" stroke-width="1.3"/><rect x="17.5" y="37.8" width="13" height="2.6" rx="1.3" fill="#D9B372"/><ellipse cx="24" cy="22.5" rx="15" ry="4.4" fill="#FAF3EC"/><ellipse cx="24" cy="22.5" rx="12.5" ry="3.1" fill="url(#sspr)"/></svg>`,
  trays: `<svg viewBox="0 0 48 48" fill="none" class="svg-3d-cat" aria-hidden="true"><defs><linearGradient id="strr" x1="4" y1="22" x2="44" y2="38" gradientUnits="userSpaceOnUse"><stop stop-color="#F5DBA4"/><stop offset="0.5" stop-color="#D9B372"/><stop offset="1" stop-color="#7A5520"/></linearGradient><radialGradient id="strc" cx="50%" cy="40%" r="60%"><stop stop-color="#F5DFB0"/><stop offset="1" stop-color="#C49442"/></radialGradient></defs><ellipse cx="24" cy="41.5" rx="18" ry="2.8" fill="#000" opacity="0.45"/><ellipse cx="6.2" cy="29.5" rx="2.2" ry="3.6" stroke="#E8CE9A" stroke-width="2"/><ellipse cx="41.8" cy="29.5" rx="2.2" ry="3.6" stroke="#E8CE9A" stroke-width="2"/><ellipse cx="24" cy="31" rx="17.5" ry="7.8" fill="#8C6226"/><ellipse cx="24" cy="29" rx="17.5" ry="7.4" fill="url(#strr)"/><ellipse cx="24" cy="28.6" rx="13.8" ry="5.4" fill="url(#strc)"/><rect x="13" y="23.5" width="9" height="4.2" rx="2.1" transform="rotate(-12 13 23.5)" fill="#8C2C14"/><rect x="25.5" y="22.8" width="9.5" height="4.2" rx="2.1" transform="rotate(14 25.5 22.8)" fill="#A83C19"/><circle cx="24" cy="21" r="4.2" fill="#C45C24"/></svg>`,
  chicken: `<svg viewBox="0 0 48 48" fill="none" class="svg-3d-cat" aria-hidden="true"><defs><radialGradient id="schMeat" cx="38%" cy="30%" r="70%"><stop offset="0%" stop-color="#F7B160"/><stop offset="55%" stop-color="#C86320"/><stop offset="100%" stop-color="#70280A"/></radialGradient><linearGradient id="schBone" x1="8" y1="30" x2="18" y2="40" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#FFFDF8"/><stop offset="100%" stop-color="#C8B9A6"/></linearGradient></defs><ellipse cx="24" cy="42.5" rx="13" ry="2.6" fill="#000" opacity="0.45"/><path d="M18.5 29L12.5 35.2" stroke="url(#schBone)" stroke-width="5.2" stroke-linecap="round"/><circle cx="10.8" cy="36.2" r="2.8" fill="url(#schBone)"/><circle cx="13.8" cy="38.2" r="2.6" fill="url(#schBone)"/><path d="M35.5 11.5C40.5 16.5 39.8 24.5 34.2 29.8C30.6 33.2 25.5 34.2 21.8 32.5L17.2 28C15.5 24.2 16.5 19.2 20 15.6C25.2 10 30.8 6.8 35.5 11.5Z" fill="url(#schMeat)"/></svg>`,
  pigeon: `<svg viewBox="0 0 48 48" fill="none" class="svg-3d-cat" aria-hidden="true"><defs><radialGradient id="spgb" cx="38%" cy="30%" r="70%"><stop stop-color="#FFD08A"/><stop offset="0.55" stop-color="#C86D24"/><stop offset="1" stop-color="#69260C"/></radialGradient></defs><ellipse cx="24" cy="41.8" rx="16" ry="2.6" fill="#000" opacity="0.45"/><ellipse cx="24" cy="34.5" rx="16.5" ry="5.5" fill="#FAF3EC" stroke="#D9B372" stroke-width="1.5"/><path d="M31 28L36.5 22.5" stroke="#FAF3EC" stroke-width="3.2" stroke-linecap="round"/><circle cx="37.2" cy="21.8" r="1.8" fill="#FAF3EC"/><path d="M12.5 29C12.5 22.2 17.8 18.2 24.5 18.2C30.2 18.2 34.8 21.8 34.8 27.2C34.8 31.2 30.8 33.8 24.5 33.8C17.2 33.8 12.5 32.2 12.5 29Z" fill="url(#spgb)"/><ellipse cx="14" cy="33" rx="3.2" ry="1.6" fill="#4FC263"/></svg>`,
  kawarea: `<svg viewBox="0 0 48 48" fill="none" class="svg-3d-cat" aria-hidden="true"><defs><linearGradient id="skwp" x1="9" y1="20" x2="39" y2="39" gradientUnits="userSpaceOnUse"><stop stop-color="#E6B873"/><stop offset="0.52" stop-color="#A66B2B"/><stop offset="1" stop-color="#5C320E"/></linearGradient><radialGradient id="skwb" cx="45%" cy="40%" r="60%"><stop stop-color="#FFDF9A"/><stop offset="0.7" stop-color="#B86B20"/><stop offset="1" stop-color="#5C280A"/></radialGradient></defs><ellipse cx="24" cy="41.8" rx="14.5" ry="2.5" fill="#000" opacity="0.45"/><path d="M21 20L16 11.5" stroke="#FAF3EC" stroke-width="5.2" stroke-linecap="round"/><circle cx="14.2" cy="10.2" r="2.6" fill="#FAF3EC"/><circle cx="17.8" cy="9.8" r="2.4" fill="#E6D8CC"/><path d="M9.5 21.5H38.5L36.5 36.2C36 38.4 34 39.8 31.8 39.8H16.2C14 39.8 12 38.4 11.5 36.2L9.5 21.5Z" fill="url(#skwp)"/><ellipse cx="24" cy="21.5" rx="14.5" ry="4" fill="url(#skwb)" stroke="#F5DBA4" stroke-width="1.1"/></svg>`,
  waraq: `<svg viewBox="0 0 48 48" fill="none" class="svg-3d-cat" aria-hidden="true"><defs><linearGradient id="swqf" x1="8" y1="16" x2="40" y2="38" gradientUnits="userSpaceOnUse"><stop stop-color="#FAF3EC"/><stop offset="0.45" stop-color="#D9C8B8"/><stop offset="1" stop-color="#8C7463"/></linearGradient></defs><ellipse cx="24" cy="41.8" rx="15" ry="2.6" fill="#000" opacity="0.45"/><path d="M8.5 23.5L15 16H33L39.5 23.5L36.5 36.8C36.1 38.4 34.7 39.5 33 39.5H15C13.3 39.5 11.9 38.4 11.5 36.8L8.5 23.5Z" fill="url(#swqf)"/><ellipse cx="24" cy="21" rx="8.8" ry="3.2" fill="#7D2912"/><path d="M8.5 23.5L24 27L39.5 23.5" stroke="#A67D38" stroke-width="1.5" stroke-linejoin="round"/><path d="M12.5 33.5H35.5" stroke="#D9B372" stroke-width="2.2" stroke-linecap="round"/></svg>`,
};

const DEFAULT_BANNERS = [
  {
    id: "bn-spicy-combo",
    ctaText: "اطلب الآن",
    image: "/src/assets/images/hero_spicy_combo_1798687096711.jpg",
    linkedProductId: "hs-spicy-combo",
  },
  {
    id: "bn-double-beef",
    ctaText: "جرّبه الآن",
    image: "/src/assets/images/food_double_beef_1798687096970.jpg",
    linkedProductId: "hs-double-beef",
  },
  {
    id: "bn-pizza-night",
    ctaText: "اطلبها الآن",
    image: "/src/assets/images/food_artisan_pizza_1798687098039.jpg",
    linkedProductId: "hs-pepperoni-pizza",
  },
];

const MENU_ITEMS = [
  { id: "hs-cheese-burger", name: "تشيز برجر كلاسيك", category: "burgers", price: 165, isPopular: true, ingredients: "لحم أنجوس · شيدر · صوص خاص", image: "/src/assets/images/food_cheese_burger_1798687096442.jpg", isSpicy: false },
  { id: "hs-spicy-chicken", name: "سبايسي تشيكن برجر", category: "chicken", price: 185, isPopular: true, ingredients: "دجاج مقرمش حار · شيدر · مخلل", image: "/src/assets/images/food_spicy_chicken_1798687096658.jpg", isSpicy: true },
  { id: "hs-double-beef", name: "دبل بيف سماش", category: "burgers", price: 225, isPopular: true, ingredients: "شريحتا لحم · شيدر مضاعف · بصل مكرمل", image: "/src/assets/images/food_double_beef_1798687096970.jpg", isSpicy: false },
  { id: "hs-pepperoni-pizza", name: "بيتزا بيبروني بالحطب", category: "pizza", price: 260, isPopular: true, ingredients: "موزاريلا · بيبروني فاخر · ريحان", image: "/src/assets/images/food_artisan_pizza_1798687098039.jpg", isSpicy: true },
  { id: "hs-cheddar-fries", name: "بطاطس شيدر مقرمشة", category: "fries", price: 75, isPopular: false, ingredients: "بطاطس ذهبية · جبن شيدر ساخن", image: "/src/assets/images/food_crispy_fries_1798687097642.jpg", isSpicy: false },
  { id: "hs-spicy-combo", name: "كومبو البرجر الحار", category: "burgers", price: 245, isPopular: true, ingredients: "برجر حار + بطاطس + مشروب بارد", image: "/src/assets/images/hero_spicy_combo_1798687096711.jpg", isSpicy: true },
];

const SIZES = {
  regular: { label: "عادي", extra: 0 },
  large: { label: "كبير", extra: 35 },
  xlarge: { label: "عائلي", extra: 75 },
};

const STATUS_LABELS = {
  pending: "طلب جديد",
  preparing: "قيد التحضير",
  shipped: "في الطريق",
  completed: "تم التوصيل",
  cancelled: "ملغي",
};

function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}
function money(n) { return `${Number(n).toLocaleString("ar-EG")} ج.م`; }
function readJson(k, fb) { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch { return fb; } }
function writeJson(k, v) {
  localStorage.setItem(k, JSON.stringify(v));
  try { const ch = new BroadcastChannel("hayati_alsheikh_sync"); ch.postMessage({ type: k }); ch.close(); } catch { /* ignore */ }
}

function getSettings() {
  const s = readJson(SETTINGS_KEY, {});
  const rawName = typeof s.storeName === "string" ? s.storeName.trim() : "";
  return {
    storeName: !rawName || rawName === "حياتي الشيخ" ? "حاتي الشيخ" : rawName,
    logoImage: s.logoImage || DEFAULT_LOGO,
    googleReviewUrl: s.googleReviewUrl || DEFAULT_GOOGLE_REVIEW_URL,
  };
}

async function sendToSupabase(order) {
  const key = SUPABASE_CONFIG.publishableKey || SUPABASE_CONFIG.anonKey || "";
  if (!SUPABASE_CONFIG.url || !key) return;
  const headers = {
    "Content-Type": "application/json",
    apikey: key,
    Prefer: "return=minimal",
  };
  if (key.startsWith("eyJ")) {
    headers.Authorization = `Bearer ${key}`;
  }
  try {
    await fetch(`${SUPABASE_CONFIG.url.replace(/\/$/, "")}/rest/v1/orders`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        id: order.id,
        customer_name: order.customerName,
        phone: order.phone,
        city: order.city,
        address: order.address,
        payment_method: order.paymentMethod || "cod",
        notes: order.notes || "",
        items: order.items || [],
        subtotal: order.subtotal,
        shipping_fee: order.shippingFee,
        total: order.total,
        status: order.status || "pending",
        created_at: order.createdAt,
      }),
    });
  } catch { /* fallback kept locally */ }
}

function applyStoreHeader() {
  const settings = getSettings();
  const parts = String(settings.storeName).trim().split(/\s+/);
  const nameHtml = `${esc(parts[0] || "حاتي")} <em>${esc(parts.slice(1).join(" "))}</em>`;
  const titleEl = document.getElementById("store-name-title");
  if (titleEl) titleEl.innerHTML = nameHtml;
  const splashNameEl = document.getElementById("splash-store-name");
  if (splashNameEl) splashNameEl.innerHTML = nameHtml;
  const logoHtml = `<img src="${esc(settings.logoImage)}" alt="${esc(settings.storeName)}" />`;
  const logoSlot = document.getElementById("store-logo-slot");
  if (logoSlot) logoSlot.innerHTML = logoHtml;
  const splashLogo = document.getElementById("splash-logo-slot");
  if (splashLogo) splashLogo.innerHTML = logoHtml;
  const footerName = document.getElementById("footer-store-name");
  if (footerName) footerName.textContent = settings.storeName;
  const gLink = document.getElementById("google-review-link");
  if (gLink) gLink.href = settings.googleReviewUrl;
}

function initSplashScreen() {
  const splash = document.getElementById("splash-screen");
  if (!splash) return;
  const close = () => {
    if (splash.classList.contains("closing")) return;
    splash.classList.add("closing");
    setTimeout(() => { splash.hidden = true; }, 480);
  };
  splash.addEventListener("click", close);
  setTimeout(close, 3000);
}

function getCartQtyMap() {
  const map = {};
  readJson(CART_KEY, []).forEach((i) => {
    map[i.productId] = (map[i.productId] || 0) + Number(i.quantity || 0);
  });
  return map;
}

function initStorefront() {
  const grid = document.getElementById("products-grid");
  if (!grid) return;

  applyStoreHeader();

  let activeCat = "all";
  let activeTab = "all";
  let query = "";
  let mode = "cart";
  let lastOrderId = "";
  let slideIdx = 0;

  const badge = document.getElementById("cart-count-badge");
  const cartOverlay = document.getElementById("cart-overlay");
  const cartBody = document.getElementById("cart-body");
  const cartFooter = document.getElementById("cart-footer");
  const drawerTitle = document.getElementById("drawer-title");
  const customizerOverlay = document.getElementById("customizer-overlay");
  const customizerBody = document.getElementById("customizer-body");
  const sliderEl = document.getElementById("banner-slider");
  const menuHeading = document.getElementById("menu-heading");

  function openCart() {
    mode = "cart";
    renderCart();
    cartOverlay.hidden = false;
  }

  function renderBanners() {
    const banners = readJson(BANNERS_KEY, DEFAULT_BANNERS);
    if (!banners.length) return;
    slideIdx = slideIdx % banners.length;
    sliderEl.innerHTML =
      banners.map((b, i) => `
        <div class="banner-slide ${i === slideIdx ? "active" : ""}" data-banner-product="${esc(b.linkedProductId || "")}">
          <img src="${esc(b.image)}" alt="${esc(b.title || "عرض خاص")}" />
          <div class="banner-vignette"></div>
          <button type="button" class="btn-brand banner-cta-btn" data-banner-cta="${esc(b.linkedProductId || "")}">${esc(b.ctaText || "اطلب الآن")}</button>
        </div>`).join("") +
      (banners.length > 1
        ? `<div class="banner-dots">${banners.map((_, i) => `<button type="button" class="banner-dot ${i === slideIdx ? "active" : ""}" data-slide="${i}" aria-label="شريحة ${i + 1}"></button>`).join("")}</div>`
        : "");
  }

  sliderEl.addEventListener("click", (e) => {
    const dot = e.target.closest("[data-slide]");
    if (dot) {
      e.stopPropagation();
      slideIdx = Number(dot.dataset.slide);
      renderBanners();
      return;
    }
    const target = e.target.closest("[data-banner-cta], [data-banner-product]");
    const pid = target?.dataset.bannerCta || target?.dataset.bannerProduct;
    const item = MENU_ITEMS.find((p) => p.id === pid) || MENU_ITEMS[0];
    if (item) openCustomizer(item);
  });

  setInterval(() => {
    const banners = readJson(BANNERS_KEY, DEFAULT_BANNERS);
    if (banners.length <= 1) return;
    slideIdx = (slideIdx + 1) % banners.length;
    renderBanners();
  }, 4500);

  function renderBadge() {
    const count = readJson(CART_KEY, []).reduce((s, i) => s + i.quantity, 0);
    badge.textContent = String(count);
    badge.hidden = count === 0;
  }

  function renderCategories() {
    const catRow = document.getElementById("category-icons");
    if (!catRow) return;
    const cats = readJson(CATEGORIES_KEY, DEFAULT_CATEGORIES);
    if (activeCat !== "all" && !cats.some((c) => c.id === activeCat)) activeCat = "all";
    catRow.innerHTML = cats.map((c) => {
      const iconHtml = c.customImage
        ? `<img src="${esc(c.customImage)}" alt="${esc(c.label)}" style="width:44px;height:44px;border-radius:12px;object-fit:cover;" />`
        : CAT_ICON_SVGS[c.iconKey || c.id] || CAT_ICON_SVGS.grills;
      return `<button type="button" class="bare-cat-btn ${activeCat === c.id ? "active" : ""}" data-category="${esc(c.id)}">${iconHtml}<span>${esc(c.label)}</span></button>`;
    }).join("");
  }

  function renderMenu() {
    const qtyMap = getCartQtyMap();
    const favs = readJson(FAVS_KEY, []);

    if (menuHeading) {
      menuHeading.textContent =
        activeTab === "offers" ? "العروض والأكثر طلباً" : activeTab === "favorites" ? "مفضلتك" : "الأكثر طلباً الآن";
    }

    const list = MENU_ITEMS.filter((item) => {
      if (activeTab === "offers" && !item.isPopular) return false;
      if (activeTab === "favorites" && !favs.includes(item.id)) return false;
      if (activeCat !== "all" && item.category !== activeCat) return false;
      if (query && !item.name.includes(query) && !item.ingredients.includes(query)) return false;
      return true;
    });

    if (!list.length) {
      grid.innerHTML = `<p style="color:var(--muted);padding:24px 0;">لا توجد أصناف مطابقة حالياً.</p>`;
      return;
    }

    const cardsHtml = list.map((item) => {
      const qty = qtyMap[item.id] || 0;
      const isSelected = qty > 0;
      const isFav = favs.includes(item.id);
      return `
        <article class="food-card" data-open="${esc(item.id)}">
          <div class="food-media">
            <img src="${esc(item.image)}" alt="${esc(item.name)}" />
            ${item.isSpicy ? `<span class="spicy-badge">حار</span>` : ""}
            <button type="button" class="fav-chip ${isFav ? "active" : ""}" data-fav="${esc(item.id)}" aria-label="المفضلة">${isFav ? "♥" : "♡"}</button>
          </div>
          <div class="food-title-row">
            <h3>${esc(item.name)}</h3>
          </div>
          <p class="food-desc">${esc(item.ingredients)}</p>
          <div class="food-footer">
            <span class="food-price tabular">${money(item.price)}</span>
            ${
              isSelected
                ? `<button type="button" class="btn-selected" data-open-cart="1">تم الاختيار ✓</button>`
                : `<button type="button" class="btn-plus" data-quick="${esc(item.id)}">+ إضافة</button>`
            }
          </div>
          ${isSelected ? `<div class="selected-hint">في السلة (${qty}) · يمكنك الزيادة من السلة</div>` : ""}
        </article>`;
    });

    const inlinePromo = { ...DEFAULT_INLINE_PROMO, ...readJson(INLINE_PROMO_KEY, {}) };
    if (activeTab === "all" && activeCat === "all" && !query && inlinePromo.enabled && cardsHtml.length > 2) {
      const promoHtml = `
        <div class="inline-offer-banner" role="button" tabindex="0" data-open-promo="${esc(inlinePromo.linkedProductId || "hs-spicy-combo")}">
          <img src="${esc(inlinePromo.image)}" alt="${esc(inlinePromo.title || "عرض خاص")}" class="inline-offer-full-img" />
          <div class="inline-offer-vignette" aria-hidden="true"></div>
          <span class="btn-brand inline-offer-cta">${esc(inlinePromo.ctaText || "اطلب العرض")}</span>
        </div>`;
      cardsHtml.splice(2, 0, promoHtml);
    }

    grid.innerHTML = cardsHtml.join("");
  }

  function addItem(item, sizeKey, sizeLabel, addons, qty, unitPrice) {
    const cart = readJson(CART_KEY, []);
    const key = `${item.id}_${sizeKey}_${addons.join("-")}`;
    const existing = cart.find((c) => c.key === key);
    if (existing) existing.quantity += qty;
    else cart.push({ key, productId: item.id, name: item.name, sizeLabel, addons, price: unitPrice, quantity: qty });
    writeJson(CART_KEY, cart);
    renderBadge();
    renderMenu();
  }

  function openCustomizer(item) {
    const qtyOptions = readJson(QUANTITIES_KEY, DEFAULT_QUANTITIES);
    const safeOpts = qtyOptions.length ? qtyOptions : DEFAULT_QUANTITIES;
    let size = safeOpts[0].id, addCheese = false, addSauce = false;
    const settings = getSettings();

    function draw() {
      const activeOpt = safeOpts.find((o) => o.id === size) || safeOpts[0];
      const unit = Math.max(10, item.price + Number(activeOpt.extra || 0) + (addCheese ? 25 : 0) + (addSauce ? 15 : 0));
      const selectedQty = getCartQtyMap()[item.id] || 0;
      customizerBody.innerHTML = `
        <div class="sheet-handle"></div>
        <img src="${esc(item.image)}" alt="${esc(item.name)}" class="sheet-hero-img" />
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
          <h3 style="font-size:17px;">${esc(item.name)}</h3>
          <button type="button" class="icon-btn" id="close-cust" aria-label="إغلاق">✕</button>
        </div>
        <p style="font-size:12px;color:var(--muted);margin-bottom:12px;">${esc(item.ingredients)}</p>
        <div style="margin-bottom:12px;">
          <span style="display:block;font-size:13px;margin-bottom:6px;">الكمية</span>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${safeOpts.map((v) => `<button type="button" data-size="${esc(v.id)}" style="padding:5px 11px;border-radius:999px;font-size:12px;border:1px solid ${activeOpt.id === v.id ? "#D9B372" : "rgba(250,243,236,0.14)"};background:${activeOpt.id === v.id ? "rgba(217,179,114,0.22)" : "transparent"};color:#faf3ec;cursor:pointer;">${esc(v.label)}</button>`).join("")}
          </div>
        </div>
        <label style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:13px;"><span>إضافة جبن شيدر (+25 ج.م)</span><input type="checkbox" id="chk-cheese" ${addCheese ? "checked" : ""} /></label>
        <label style="display:flex;justify-content:space-between;margin-bottom:14px;font-size:13px;"><span>صوص حاتي الخاص (+15 ج.م)</span><input type="checkbox" id="chk-sauce" ${addSauce ? "checked" : ""} /></label>
        ${
          selectedQty > 0
            ? `<button type="button" id="sheet-go-cart" class="btn-selected" style="width:100%;padding:11px 16px;font-size:13px;">تم الاختيار (${selectedQty}) · افتح السلة لزيادة الكمية</button>`
            : `<button type="button" id="confirm-add" class="btn-brand" style="width:100%;justify-content:space-between;padding:11px 16px;"><span>أضف إلى السلة</span><span class="tabular">${money(unit)}</span></button>`
        }
        <div style="text-align:center;">
          <a href="${esc(settings.googleReviewUrl)}" target="_blank" rel="noopener noreferrer" class="sheet-google-link">قيّم خدمتنا ↗</a>
        </div>`;

      customizerBody.querySelector("#close-cust").onclick = () => (customizerOverlay.hidden = true);
      customizerBody.querySelectorAll("[data-size]").forEach((b) => (b.onclick = () => { size = b.dataset.size; draw(); }));
      customizerBody.querySelector("#chk-cheese").onchange = (e) => { addCheese = e.target.checked; draw(); };
      customizerBody.querySelector("#chk-sauce").onchange = (e) => { addSauce = e.target.checked; draw(); };

      const goCartBtn = customizerBody.querySelector("#sheet-go-cart");
      if (goCartBtn) {
        goCartBtn.onclick = () => {
          customizerOverlay.hidden = true;
          openCart();
        };
      }

      const confirmBtn = customizerBody.querySelector("#confirm-add");
      if (confirmBtn) {
        confirmBtn.onclick = () => {
          const addons = [];
          if (addCheese) addons.push("إضافة جبن شيدر");
          if (addSauce) addons.push("صوص حاتي الخاص");
          addItem(item, activeOpt.id, activeOpt.label, addons, 1, unit);
          draw();
        };
      }
    }

    draw();
    customizerOverlay.hidden = false;
  }

  function renderCart() {
    const cart = readJson(CART_KEY, []);
    const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
    const shipping = cart.length === 0 || subtotal >= FREE_SHIPPING ? 0 : SHIPPING_FEE;
    const total = subtotal + shipping;

    if (mode === "done") {
      drawerTitle.textContent = "تم استلام طلبك";
      cartBody.innerHTML = `<div style="text-align:center;padding:32px 0;"><h3>تم إرسال طلبك بنجاح</h3><p style="color:var(--gold);font-size:22px;font-weight:700;margin:12px 0;" dir="ltr">${esc(lastOrderId)}</p><button type="button" id="done-close" class="btn-brand">العودة للقائمة</button></div>`;
      cartFooter.innerHTML = "";
      document.getElementById("done-close").onclick = () => (cartOverlay.hidden = true);
      return;
    }

    if (mode === "checkout") {
      drawerTitle.textContent = "إتمام الطلب";
      cartBody.innerHTML = `
        <form id="checkout-form">
          <div class="form-group"><label>الاسم الكامل *</label><input name="customerName" required /></div>
          <div class="form-group"><label>رقم الموبايل *</label><input name="phone" required dir="ltr" placeholder="01XXXXXXXXX" /></div>
          <div class="form-group"><label>المدينة / المحافظة *</label><input name="city" required placeholder="القاهرة / الجيزة / الإسكندرية..." /></div>
          <div class="form-group"><label>العنوان بالتفصيل *</label><textarea name="address" rows="2" required></textarea></div>
          <div class="form-group"><label>ملاحظات</label><textarea name="notes" rows="2"></textarea></div>
        </form>`;
      cartFooter.innerHTML = `<button type="submit" form="checkout-form" class="btn-brand" style="width:100%;padding:13px;">تأكيد الطلب — ${money(total)}</button>`;

      document.getElementById("checkout-form").onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const orders = readJson(ORDERS_KEY, []);
        const usedIds = new Set(orders.map((o) => String(o.id || "").trim()));
        const series300 = orders
          .map((o) => {
            const digits = String(o.id || "").replace(/\D+/g, "");
            const n = digits ? Number(digits) : NaN;
            return Number.isFinite(n) && n >= 300 && n < 1000 ? n : NaN;
          })
          .filter((n) => Number.isFinite(n));
        let nextOrderNum = series300.length > 0 ? Math.max(...series300) + 1 : 300;
        while (usedIds.has(String(nextOrderNum))) nextOrderNum += 1;
        const order = {
          id: String(nextOrderNum),
          customerName: String(fd.get("customerName") || "").trim(),
          phone: String(fd.get("phone") || "").trim(),
          city: String(fd.get("city") || "").trim(),
          address: String(fd.get("address") || "").trim(),
          notes: String(fd.get("notes") || "").trim(),
          paymentMethod: "cod",
          items: cart,
          subtotal,
          shippingFee: shipping,
          total,
          status: "pending",
          createdAt: new Date().toISOString(),
        };
        writeJson(ORDERS_KEY, [order, ...orders]);
        await sendToSupabase(order);
        writeJson(CART_KEY, []);
        lastOrderId = order.id;
        mode = "done";
        renderBadge();
        renderMenu();
        renderCart();
      };
      return;
    }

    drawerTitle.textContent = "سلة الطلبات";
    if (!cart.length) { cartBody.innerHTML = `<p style="text-align:center;color:var(--muted);padding:40px 0;">السلة فارغة.</p>`; cartFooter.innerHTML = ""; return; }

    cartBody.innerHTML = cart.map((i) => `
      <div class="cart-row">
        <div>
          <strong>${esc(i.name)}</strong>
          <div style="font-size:11px;color:var(--muted);">${esc(i.sizeLabel)}</div>
          <div style="font-size:12px;color:var(--gold);">${money(i.price * i.quantity)}</div>
        </div>
        <div class="qty-box">
          <button type="button" class="qty-btn" data-dec="${esc(i.key)}" aria-label="تقليل">−</button>
          <span class="tabular" style="min-width:18px;text-align:center;font-weight:700;">${i.quantity}</span>
          <button type="button" class="qty-btn" data-inc="${esc(i.key)}" aria-label="زيادة">+</button>
          <button type="button" class="icon-btn" data-remove="${esc(i.key)}" aria-label="حذف">✕</button>
        </div>
      </div>`).join("");
    cartFooter.innerHTML = `
      <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin-bottom:6px;">
        <span>التوصيل</span>
        <span>${shipping === 0 ? "مجاني" : money(shipping)}</span>
      </div>
      <div style="display:flex;justify-content:space-between;margin-bottom:12px;font-weight:700;">
        <span>الإجمالي</span>
        <span style="color:var(--gold);">${money(total)}</span>
      </div>
      <button type="button" id="go-checkout" class="btn-brand" style="width:100%;">متابعة الطلب</button>`;
    document.getElementById("go-checkout").onclick = () => { mode = "checkout"; renderCart(); };
  }

  grid.addEventListener("click", (e) => {
    const promo = e.target.closest("[data-open-promo]");
    if (promo) {
      const it = MENU_ITEMS.find((p) => p.id === promo.dataset.openPromo) || MENU_ITEMS[0];
      if (it) openCustomizer(it);
      return;
    }
    const favBtn = e.target.closest("[data-fav]");
    if (favBtn) {
      e.stopPropagation();
      const id = favBtn.dataset.fav;
      const favs = readJson(FAVS_KEY, []);
      const next = favs.includes(id) ? favs.filter((f) => f !== id) : [...favs, id];
      writeJson(FAVS_KEY, next);
      renderMenu();
      return;
    }
    const openCartBtn = e.target.closest("[data-open-cart]");
    if (openCartBtn) {
      e.stopPropagation();
      openCart();
      return;
    }
    const qBtn = e.target.closest("[data-quick]");
    if (qBtn) {
      e.stopPropagation();
      const it = MENU_ITEMS.find((p) => p.id === qBtn.dataset.quick);
      if (it) {
        const qtyOptions = readJson(QUANTITIES_KEY, DEFAULT_QUANTITIES);
        const def = qtyOptions.find((o) => Number(o.extra) === 0) || qtyOptions[0] || DEFAULT_QUANTITIES[2];
        addItem(it, def.id, def.label, [], 1, Math.max(10, it.price + Number(def.extra || 0)));
      }
      return;
    }
    const card = e.target.closest("[data-open]");
    if (card) {
      const it = MENU_ITEMS.find((p) => p.id === card.dataset.open);
      if (it) openCustomizer(it);
    }
  });

  cartBody.addEventListener("click", (e) => {
    const inc = e.target.closest("[data-inc]");
    if (inc) {
      const cart = readJson(CART_KEY, []).map((i) => (i.key === inc.dataset.inc ? { ...i, quantity: i.quantity + 1 } : i));
      writeJson(CART_KEY, cart);
      renderBadge(); renderMenu(); renderCart();
      return;
    }
    const dec = e.target.closest("[data-dec]");
    if (dec) {
      const cart = readJson(CART_KEY, [])
        .map((i) => (i.key === dec.dataset.dec ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0);
      writeJson(CART_KEY, cart);
      renderBadge(); renderMenu(); renderCart();
      return;
    }
    const rem = e.target.closest("[data-remove]");
    if (!rem) return;
    writeJson(CART_KEY, readJson(CART_KEY, []).filter((i) => i.key !== rem.dataset.remove));
    renderBadge(); renderMenu(); renderCart();
  });

  document.getElementById("category-icons").addEventListener("click", (e) => {
    const btn = e.target.closest(".bare-cat-btn");
    if (!btn) return;
    const cat = btn.dataset.category;
    activeCat = activeCat === cat ? "all" : cat;
    document.querySelectorAll(".bare-cat-btn").forEach((b) => b.classList.toggle("active", b.dataset.category === activeCat));
    renderMenu();
  });

  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTab = btn.dataset.nav;
      document.querySelectorAll("[data-nav]").forEach((b) => b.classList.toggle("active", b === btn));
      renderMenu();
    });
  });

  const searchOverlay = document.getElementById("search-page-overlay");
  const searchInput = document.getElementById("search-input");
  const searchClearBtn = document.getElementById("clear-search-btn");
  const searchTriggerLabel = document.getElementById("search-trigger-label");
  const searchCatChips = document.getElementById("search-cat-chips");
  const searchRecentWrap = document.getElementById("search-recent-wrap");
  const searchResultsHead = document.getElementById("search-results-head");
  const searchResultsGrid = document.getElementById("search-results-grid");
  const RECENT_KEY = "hayati_alsheikh_recent_searches_v1";
  let searchCat = "all";

  function updateTriggerLabel() {
    if (!searchTriggerLabel) return;
    searchTriggerLabel.textContent = query || "ابحث عن وجبتك المفضلة...";
    searchTriggerLabel.style.color = query ? "var(--text)" : "var(--muted)";
  }

  function renderSearchPage() {
    if (!searchResultsGrid) return;
    const cats = readJson(CATEGORIES_KEY, DEFAULT_CATEGORIES);
    if (searchCat !== "all" && !cats.some((c) => c.id === searchCat)) searchCat = "all";
    if (searchCatChips) {
      searchCatChips.innerHTML = [
        `<button type="button" class="search-chip ${searchCat === "all" ? "active" : ""}" data-scat="all">الكل</button>`,
        ...cats.map((c) => `<button type="button" class="search-chip ${searchCat === c.id ? "active" : ""}" data-scat="${esc(c.id)}">${esc(c.label)}</button>`),
      ].join("");
    }

    const recent = readJson(RECENT_KEY, []);
    if (searchRecentWrap) {
      if (!query && recent.length) {
        searchRecentWrap.hidden = false;
        searchRecentWrap.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:12px;color:var(--muted);">عمليات البحث الأخيرة</span>
            <button type="button" id="clear-recent-btn" style="background:none;border:none;color:var(--gold);font-size:12px;cursor:pointer;">مسح الكل</button>
          </div>
          <div class="search-recent-list">${recent.map((t) => `<button type="button" class="search-recent-chip" data-recent="${esc(t)}">${esc(t)}</button>`).join("")}</div>`;
      } else {
        searchRecentWrap.hidden = true;
      }
    }

    const q = query.trim();
    const list = MENU_ITEMS.filter((item) => {
      if (searchCat !== "all" && item.category !== searchCat) return false;
      if (!q) return true;
      return item.name.includes(q) || item.ingredients.includes(q);
    });

    if (searchClearBtn) searchClearBtn.hidden = !q;
    if (searchResultsHead) {
      searchResultsHead.innerHTML = `<span>${q ? `نتائج البحث (${list.length})` : "تصفّح الأصناف"}</span>${
        q || searchCat !== "all"
          ? `<button type="button" id="reset-search-btn" style="background:none;border:none;color:var(--gold);font-size:12px;cursor:pointer;">إعادة ضبط</button>`
          : ""
      }`;
    }

    const qtyMap = getCartQtyMap();
    searchResultsGrid.innerHTML = list.length
      ? list.map((item) => {
          const qty = qtyMap[item.id] || 0;
          return `
            <article class="food-card" data-open="${esc(item.id)}">
              <div class="food-media">
                <img src="${esc(item.image)}" alt="${esc(item.name)}" />
                ${item.isSpicy ? `<span class="spicy-badge">حار</span>` : ""}
              </div>
              <div class="food-title-row"><h3>${esc(item.name)}</h3></div>
              <p class="food-desc">${esc(item.ingredients)}</p>
              <div class="food-footer">
                <span class="food-price tabular">${money(item.price)}</span>
                ${
                  qty > 0
                    ? `<button type="button" class="btn-selected" data-open-cart="1">تم الاختيار ✓</button>`
                    : `<button type="button" class="btn-plus" data-quick="${esc(item.id)}">+ إضافة</button>`
                }
              </div>
            </article>`;
        }).join("")
      : `<div style="grid-column:1/-1;text-align:center;padding:48px 16px;color:var(--muted);">لا توجد أصناف مطابقة لبحثك.</div>`;
  }

  function openSearchPage() {
    if (!searchOverlay) return;
    if (searchInput) searchInput.value = query;
    renderSearchPage();
    searchOverlay.hidden = false;
    document.body.style.overflow = "hidden";
    setTimeout(() => searchInput?.focus(), 60);
  }
  function closeSearchPage() {
    if (!searchOverlay) return;
    searchOverlay.hidden = true;
    document.body.style.overflow = "";
    updateTriggerLabel();
    renderMenu();
  }

  const openSearchBtn = document.getElementById("open-search-btn");
  const closeSearchBtn = document.getElementById("close-search-btn");
  const searchForm = document.getElementById("search-page-form");
  if (openSearchBtn) openSearchBtn.onclick = openSearchPage;
  if (closeSearchBtn) closeSearchBtn.onclick = closeSearchPage;
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      query = e.target.value.trim();
      updateTriggerLabel();
      renderSearchPage();
      renderMenu();
    });
  }
  if (searchClearBtn) {
    searchClearBtn.onclick = () => {
      query = "";
      if (searchInput) searchInput.value = "";
      updateTriggerLabel();
      renderSearchPage();
      renderMenu();
      searchInput?.focus();
    };
  }
  if (searchForm) {
    searchForm.onsubmit = (e) => {
      e.preventDefault();
      query = (searchInput?.value || "").trim();
      if (query.length >= 2) {
        const prev = readJson(RECENT_KEY, []);
        writeJson(RECENT_KEY, [query, ...prev.filter((r) => r !== query)].slice(0, 6));
      }
      updateTriggerLabel();
      renderSearchPage();
      renderMenu();
      searchInput?.blur();
    };
  }
  if (searchCatChips) {
    searchCatChips.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-scat]");
      if (!chip) return;
      searchCat = chip.dataset.scat;
      renderSearchPage();
    });
  }
  if (searchRecentWrap) {
    searchRecentWrap.addEventListener("click", (e) => {
      if (e.target.closest("#clear-recent-btn")) {
        writeJson(RECENT_KEY, []);
        renderSearchPage();
        return;
      }
      const chip = e.target.closest("[data-recent]");
      if (!chip) return;
      query = chip.dataset.recent;
      if (searchInput) searchInput.value = query;
      updateTriggerLabel();
      renderSearchPage();
      renderMenu();
    });
  }
  if (searchResultsHead) {
    searchResultsHead.addEventListener("click", (e) => {
      if (!e.target.closest("#reset-search-btn")) return;
      query = "";
      searchCat = "all";
      if (searchInput) searchInput.value = "";
      updateTriggerLabel();
      renderSearchPage();
      renderMenu();
    });
  }
  if (searchResultsGrid) {
    searchResultsGrid.addEventListener("click", (e) => {
      const cartBtn = e.target.closest("[data-open-cart]");
      if (cartBtn) { e.stopPropagation(); openCart(); return; }
      const qBtn = e.target.closest("[data-quick]");
      if (qBtn) {
        e.stopPropagation();
        const it = MENU_ITEMS.find((p) => p.id === qBtn.dataset.quick);
        if (it) {
          const qtyOptions = readJson(QUANTITIES_KEY, DEFAULT_QUANTITIES);
          const def = qtyOptions.find((o) => Number(o.extra) === 0) || qtyOptions[0] || DEFAULT_QUANTITIES[2];
          addItem(it, def.id, def.label, [], 1, Math.max(10, it.price + Number(def.extra || 0)));
          renderSearchPage();
        }
        return;
      }
      const card = e.target.closest("[data-open]");
      if (card) {
        const it = MENU_ITEMS.find((p) => p.id === card.dataset.open);
        if (it) openCustomizer(it);
      }
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && searchOverlay && !searchOverlay.hidden) closeSearchPage();
  });

  document.getElementById("open-cart-btn").onclick = openCart;
  document.getElementById("close-cart-btn").onclick = () => (cartOverlay.hidden = true);
  cartOverlay.onclick = (e) => { if (e.target === cartOverlay) cartOverlay.hidden = true; };
  customizerOverlay.onclick = (e) => { if (e.target === customizerOverlay) customizerOverlay.hidden = true; };

  try {
    const ch = new BroadcastChannel("hayati_alsheikh_sync");
    ch.onmessage = () => { applyStoreHeader(); renderBanners(); renderCategories(); renderMenu(); renderBadge(); };
  } catch { /* ignore */ }

  renderBanners();
  renderCategories();
  renderMenu();
  renderBadge();
}

function initAdmin() {
  const tbody = document.getElementById("admin-orders-body");
  if (!tbody) return;

  const settingsForm = document.getElementById("admin-settings-form");
  const bannerForm = document.getElementById("admin-banner-form");

  function draw() {
    const orders = readJson(ORDERS_KEY, []);
    document.getElementById("kpi-total").textContent = String(orders.length);
    document.getElementById("kpi-sales").textContent = money(orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + Number(o.total || 0), 0));
    document.getElementById("kpi-pending").textContent = String(orders.filter((o) => o.status === "pending").length);
    document.getElementById("kpi-items").textContent = String(MENU_ITEMS.length);

    tbody.innerHTML = orders.length
      ? orders.map((o) => `
        <tr>
          <td class="tabular" dir="ltr" style="color:var(--gold);font-weight:700;">${esc(o.id)}</td>
          <td><strong>${esc(o.customerName)}</strong><br/><span style="color:var(--muted);font-size:12px;" dir="ltr">${esc(o.phone)}</span></td>
          <td>${esc((o.items || []).map((i) => `${i.quantity}× ${i.name} (${i.sizeLabel || "عادي"})`).join("، "))}</td>
          <td class="tabular" style="font-weight:700;">${money(o.total)}</td>
          <td><select class="status-select" data-st="${esc(o.id)}">${Object.entries(STATUS_LABELS).map(([k, l]) => `<option value="${k}" ${o.status === k ? "selected" : ""}>${l}</option>`).join("")}</select></td>
          <td><button type="button" class="btn-danger" data-del="${esc(o.id)}">حذف</button></td>
        </tr>`).join("")
      : `<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:32px;">لا توجد طلبات حتى الآن.</td></tr>`;
  }

  if (settingsForm) {
    const cur = getSettings();
    settingsForm.storeName.value = cur.storeName;
    settingsForm.logoImage.value = cur.logoImage;
    if (settingsForm.googleReviewUrl) settingsForm.googleReviewUrl.value = cur.googleReviewUrl;
    settingsForm.onsubmit = (e) => {
      e.preventDefault();
      writeJson(SETTINGS_KEY, {
        storeName: settingsForm.storeName.value.trim() || "حاتي الشيخ",
        logoImage: settingsForm.logoImage.value.trim() || DEFAULT_LOGO,
        googleReviewUrl: (settingsForm.googleReviewUrl?.value || "").trim() || DEFAULT_GOOGLE_REVIEW_URL,
      });
    };
  }

  if (bannerForm) {
    bannerForm.onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(bannerForm);
      const list = readJson(BANNERS_KEY, DEFAULT_BANNERS);
      list.push({
        id: `bn-${Date.now()}`,
        ctaText: String(fd.get("ctaText") || "اطلب الآن").trim(),
        image: String(fd.get("image") || "").trim(),
        linkedProductId: "hs-spicy-combo",
      });
      writeJson(BANNERS_KEY, list);
      bannerForm.reset();
    };
  }

  const promoForm = document.getElementById("admin-inline-promo-form");
  if (promoForm) {
    const cur = { ...DEFAULT_INLINE_PROMO, ...readJson(INLINE_PROMO_KEY, {}) };
    promoForm.enabled.checked = Boolean(cur.enabled);
    promoForm.title.value = cur.title;
    promoForm.kicker.value = cur.kicker;
    promoForm.subtitle.value = cur.subtitle;
    promoForm.ctaText.value = cur.ctaText;
    promoForm.image.value = cur.image;
    promoForm.onsubmit = (e) => {
      e.preventDefault();
      writeJson(INLINE_PROMO_KEY, {
        ...cur,
        enabled: promoForm.enabled.checked,
        title: promoForm.title.value.trim(),
        kicker: promoForm.kicker.value.trim(),
        subtitle: promoForm.subtitle.value.trim(),
        ctaText: promoForm.ctaText.value.trim() || "اطلب العرض",
        image: promoForm.image.value.trim() || DEFAULT_INLINE_PROMO.image,
      });
    };
  }

  const qtyBox = document.getElementById("admin-quantities-list");
  if (qtyBox) {
    const renderQtyAdmin = () => {
      const list = readJson(QUANTITIES_KEY, DEFAULT_QUANTITIES);
      qtyBox.innerHTML = list.map((o) => `
        <div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;">
          <input value="${esc(o.label)}" data-qlabel="${esc(o.id)}" style="flex:1;padding:8px 12px;border-radius:10px;border:1px solid var(--border);background:#2a0b0e;color:#faf3ec;" />
          <input type="number" value="${Number(o.extra || 0)}" data-qextra="${esc(o.id)}" style="width:90px;padding:8px;border-radius:10px;border:1px solid var(--border);background:#2a0b0e;color:#e8ce9a;" />
          <button type="button" class="btn-danger" data-qdel="${esc(o.id)}">حذف</button>
        </div>`).join("");
    };
    qtyBox.addEventListener("change", (e) => {
      const lbl = e.target.closest("[data-qlabel]");
      const ext = e.target.closest("[data-qextra]");
      if (lbl) writeJson(QUANTITIES_KEY, readJson(QUANTITIES_KEY, DEFAULT_QUANTITIES).map((o) => o.id === lbl.dataset.qlabel ? { ...o, label: lbl.value } : o));
      if (ext) writeJson(QUANTITIES_KEY, readJson(QUANTITIES_KEY, DEFAULT_QUANTITIES).map((o) => o.id === ext.dataset.qextra ? { ...o, extra: Number(ext.value) || 0 } : o));
    });
    qtyBox.addEventListener("click", (e) => {
      const del = e.target.closest("[data-qdel]");
      if (!del) return;
      const cur = readJson(QUANTITIES_KEY, DEFAULT_QUANTITIES);
      if (cur.length <= 1) return;
      writeJson(QUANTITIES_KEY, cur.filter((o) => o.id !== del.dataset.qdel));
      renderQtyAdmin();
    });
    const qForm = document.getElementById("admin-qty-add-form");
    if (qForm) {
      qForm.onsubmit = (e) => {
        e.preventDefault();
        const cur = readJson(QUANTITIES_KEY, DEFAULT_QUANTITIES);
        cur.push({ id: `qty-${Date.now()}`, label: qForm.label.value.trim(), extra: Number(qForm.extra.value) || 0 });
        writeJson(QUANTITIES_KEY, cur);
        qForm.reset();
        renderQtyAdmin();
      };
    }
    renderQtyAdmin();
  }

  const catBox = document.getElementById("admin-categories-list");
  if (catBox) {
    const renderCatAdmin = () => {
      const list = readJson(CATEGORIES_KEY, DEFAULT_CATEGORIES);
      catBox.innerHTML = list.map((c) => `
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px;">
          <input value="${esc(c.label)}" data-clabel="${esc(c.id)}" style="flex:1;min-width:130px;padding:8px 12px;border-radius:10px;border:1px solid var(--border);background:#2a0b0e;color:#faf3ec;" />
          <select data-cicon="${esc(c.id)}" style="padding:8px;border-radius:10px;border:1px solid var(--border);background:#2a0b0e;color:#e8ce9a;">
            ${CAT_ICON_PRESETS.map(([k, lbl]) => `<option value="${k}" ${(c.iconKey || c.id) === k ? "selected" : ""}>${lbl}</option>`).join("")}
          </select>
          <input value="${esc(c.customImage || "")}" dir="ltr" placeholder="رابط صورة (اختياري)" data-cimg="${esc(c.id)}" style="flex:1;min-width:150px;padding:8px 12px;border-radius:10px;border:1px solid var(--border);background:#2a0b0e;color:#faf3ec;" />
          <button type="button" class="btn-danger" data-cdel="${esc(c.id)}">حذف</button>
        </div>`).join("");
    };
    catBox.addEventListener("change", (e) => {
      const lbl = e.target.closest("[data-clabel]");
      const icn = e.target.closest("[data-cicon]");
      const img = e.target.closest("[data-cimg]");
      const cur = readJson(CATEGORIES_KEY, DEFAULT_CATEGORIES);
      if (lbl) writeJson(CATEGORIES_KEY, cur.map((c) => c.id === lbl.dataset.clabel ? { ...c, label: lbl.value.trim() || c.label } : c));
      if (icn) writeJson(CATEGORIES_KEY, cur.map((c) => c.id === icn.dataset.cicon ? { ...c, iconKey: icn.value } : c));
      if (img) writeJson(CATEGORIES_KEY, cur.map((c) => c.id === img.dataset.cimg ? { ...c, customImage: img.value.trim() } : c));
    });
    catBox.addEventListener("click", (e) => {
      const del = e.target.closest("[data-cdel]");
      if (!del) return;
      const cur = readJson(CATEGORIES_KEY, DEFAULT_CATEGORIES);
      writeJson(CATEGORIES_KEY, cur.filter((c) => c.id !== del.dataset.cdel));
      renderCatAdmin();
    });
    const cForm = document.getElementById("admin-cat-add-form");
    if (cForm) {
      cForm.onsubmit = (e) => {
        e.preventDefault();
        const cur = readJson(CATEGORIES_KEY, DEFAULT_CATEGORIES);
        cur.push({
          id: `cat-${Date.now()}`,
          label: cForm.label.value.trim(),
          iconKey: cForm.iconKey.value || "grills",
          customImage: (cForm.customImage?.value || "").trim(),
        });
        writeJson(CATEGORIES_KEY, cur);
        cForm.reset();
        renderCatAdmin();
      };
    }
    renderCatAdmin();
  }

  tbody.addEventListener("change", (e) => {
    const sel = e.target.closest("[data-st]");
    if (!sel) return;
    writeJson(ORDERS_KEY, readJson(ORDERS_KEY, []).map((o) => (o.id === sel.dataset.st ? { ...o, status: sel.value } : o)));
    draw();
  });
  tbody.addEventListener("click", (e) => {
    const del = e.target.closest("[data-del]");
    if (!del) return;
    writeJson(ORDERS_KEY, readJson(ORDERS_KEY, []).filter((o) => o.id !== del.dataset.del));
    draw();
  });

  window.addEventListener("storage", draw);
  try { const ch = new BroadcastChannel("hayati_alsheikh_sync"); ch.onmessage = draw; } catch { /* ignore */ }
  draw();
}

document.addEventListener("DOMContentLoaded", () => { initSplashScreen(); initStorefront(); initAdmin(); });
