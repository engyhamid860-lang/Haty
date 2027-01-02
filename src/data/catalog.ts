import {
  AddonOption,
  BannerSlide,
  CategoryItem,
  InlinePromoConfig,
  Order,
  PaymentMethodConfig,
  Product,
  QuantityOption,
  StoreSettings,
} from '../types';

export const DEFAULT_PAYMENT_METHODS: PaymentMethodConfig[] = [
  {
    id: 'cod',
    label: 'الكاشير',
    iconKey: 'cashier',
    accountInfo: '',
    accountHolder: '',
    instructions: 'الدفع نقداً عند الاستلام أو مباشرة عند الكاشير.',
    enabled: true,
  },
  {
    id: 'instapay',
    label: 'إنستا باي',
    iconKey: 'instapay',
    accountInfo: '',
    accountHolder: '',
    instructions: 'حوّل عبر تطبيق InstaPay ثم أرسل رقم العملية في الملاحظات.',
    enabled: true,
  },
  {
    id: 'bank_transfer',
    label: 'حساب بنكي',
    iconKey: 'bank',
    accountInfo: '',
    accountHolder: '',
    instructions: 'حوّل إلى الحساب البنكي واكتب آخر 4 أرقام في الملاحظات.',
    enabled: true,
  },
  {
    id: 'vodafone_cash',
    label: 'فودافون كاش',
    iconKey: 'vodafone',
    accountInfo: '',
    accountHolder: '',
    instructions: 'حوّل إلى رقم المحفظة واكتب رقم المرسل في الملاحظات.',
    enabled: true,
  },
];

const assetUrl = (path: string) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

export const MIXED_GRILLS_IMAGE = assetUrl('src/assets/images/egyptian_mixed_grills_1798774963438.jpg');
export const GRILL_MEAL_IMAGE = assetUrl('src/assets/images/egyptian_grill_meal_1798774964150.jpg');
export const CLAY_TAJINE_IMAGE = assetUrl('src/assets/images/egyptian_clay_tajine_1798774964306.jpg');
export const KOFTA_SANDWICH_IMAGE = assetUrl('src/assets/images/egyptian_kofta_sandwich_1798774964785.jpg');
export const FAMILY_TRAY_IMAGE = assetUrl('src/assets/images/egyptian_family_tray_1798774965475.jpg');
export const GRILLED_CHICKEN_IMAGE = assetUrl('src/assets/images/egyptian_grilled_chicken_1798774965334.jpg');
export const HERO_COMBO_IMAGE = FAMILY_TRAY_IMAGE;

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  { id: 'grills', label: 'المشويات', iconKey: 'grills' },
  { id: 'meals', label: 'الوجبات', iconKey: 'meals' },
  { id: 'plates', label: 'الأطباق', iconKey: 'plates' },
  { id: 'tajines', label: 'الطواجن', iconKey: 'tajines' },
  { id: 'sandwiches', label: 'السندوشات', iconKey: 'sandwiches' },
  { id: 'soups', label: 'الشورب والسلطات', iconKey: 'soups' },
  { id: 'trays', label: 'الصواني', iconKey: 'trays' },
  { id: 'chicken', label: 'الفراخ', iconKey: 'chicken' },
  { id: 'pigeon', label: 'الحمام والموزة', iconKey: 'pigeon' },
  { id: 'kawarea', label: 'الكوارع', iconKey: 'kawarea' },
  { id: 'waraq', label: 'ركن الورق', iconKey: 'waraq' },
];

export const DEFAULT_QUANTITY_OPTIONS: QuantityOption[] = [
  { id: 'kilo', label: 'كيلو', extra: 260 },
  { id: 'half', label: 'نصف كيلو', extra: 120 },
  { id: 'quarter', label: 'ربع كيلو', extra: 0 },
  { id: 'eighth', label: '1/8 كيلو', extra: -45 },
];

export const DEFAULT_INLINE_PROMO: InlinePromoConfig = {
  enabled: true,
  kicker: 'عرض العائلة الخاص',
  title: 'صينية المشويات الملكية · خصم 15%',
  subtitle: 'كفتة وريش وفراخ وحمام محشي مع أرز بسمتي وسلطات',
  ctaText: 'اطلب العرض',
  image: FAMILY_TRAY_IMAGE,
  linkedProductId: 'hs-family-tray',
};

const GRILL_ADDONS: AddonOption[] = [
  { id: 'tahini', label: 'سلطة طحينة إضافية', price: 20 },
  { id: 'baladi-salad', label: 'سلطة بلدي طازجة', price: 20 },
  { id: 'bread', label: 'عيش بلدي ساخن (4 أرغفة)', price: 15 },
];

const MEAL_ADDONS: AddonOption[] = [
  { id: 'basmati', label: 'أرز بسمتي بالزعفران إضافي', price: 35 },
  { id: 'tahini', label: 'سلطة طحينة كريمية', price: 20 },
  { id: 'pickles', label: 'مخلل بلدي مشكّل', price: 15 },
];

const TAJINE_ADDONS: AddonOption[] = [
  { id: 'vermicelli-rice', label: 'أرز بالشعرية', price: 30 },
  { id: 'bread', label: 'عيش بلدي ساخن', price: 15 },
  { id: 'spicy-oil', label: 'شطة زيت حارة', price: 10 },
];

const SANDWICH_ADDONS: AddonOption[] = [
  { id: 'extra-tahini', label: 'صوص طحينة إضافي', price: 10 },
  { id: 'pickles', label: 'مخلل لفت وخيار', price: 10 },
  { id: 'spicy', label: 'شطة بلدي حارة', price: 5 },
];

const CHICKEN_ADDONS: AddonOption[] = [
  { id: 'toumeya', label: 'ثومية كريمية إضافية', price: 20 },
  { id: 'basmati', label: 'أرز بسمتي بالخلطة', price: 35 },
  { id: 'tahini', label: 'سلطة طحينة', price: 20 },
];

export const DEFAULT_GOOGLE_REVIEW_URL =
  'https://www.google.com/search?q=%D8%AD%D8%A7%D8%AA%D9%8A+%D8%A7%D9%84%D8%B4%D9%8A%D8%AE+reviews';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: 'حاتي الشيخ',
  logoImage: assetUrl('assets/aistudio/images_334da44e.png'),
  googleReviewUrl: DEFAULT_GOOGLE_REVIEW_URL,
  whatsappNumber: '01000000000',
  workingHoursEnabled: true,
  openingTime: '12:00',
  closingTime: '02:00',
  closedMessage: 'المحل مغلق حالياً، نستقبل الطلبات خلال مواعيد العمل.',
  freeShippingThreshold: 500,
  shippingFee: 35,
};

export const INITIAL_BANNERS: BannerSlide[] = [
  {
    id: 'bn-mixed-grills',
    kicker: 'على الفحم مباشرة',
    title: 'مشويات',
    highlight: 'حاتي الشيخ',
    subtitle: 'كفتة وريش وكباب وشيش طاووق مشوي على الفحم يومياً',
    badgeText: 'الأكثر طلباً',
    ctaText: 'اطلب الآن',
    image: MIXED_GRILLS_IMAGE,
    linkedProductId: 'hs-mixed-grills',
  },
  {
    id: 'bn-family-tray',
    kicker: 'عرض العائلة',
    title: 'صينية المشويات',
    highlight: 'الملكية',
    subtitle: 'تشكيلة فاخرة للعائلة مع الأرز البسمتي والسلطات والطحينة',
    badgeText: 'خصم 15%',
    ctaText: 'اطلب العرض',
    image: FAMILY_TRAY_IMAGE,
    linkedProductId: 'hs-family-tray',
  },
  {
    id: 'bn-clay-tajine',
    kicker: 'في الفخار البلدي',
    title: 'طاجن لحمة',
    highlight: 'بالبصل',
    subtitle: 'مطهوة ببطء في الفخار بالتوابل المصرية الأصيلة',
    badgeText: 'طازج يومياً',
    ctaText: 'جرّبه الآن',
    image: CLAY_TAJINE_IMAGE,
    linkedProductId: 'hs-beef-tajine',
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'hs-mixed-grills',
    name: 'مشويات مشكّلة على الفحم',
    category: 'grills',
    categoryLabel: 'المشويات',
    price: 220,
    unit: 'ربع كيلو',
    description:
      'تشكيلة حاتي الشيخ المميزة من الكفتة الضاني والريش والكباب والشيش طاووق المشوي على الفحم، تُقدّم مع العيش البلدي والخضار المشوي.',
    ingredients: 'كفتة ضاني · كباب · ريش · شيش طاووق',
    image: MIXED_GRILLS_IMAGE,
    inStock: true,
    isPopular: true,
    showQuantityOptions: true,
    availableAddons: GRILL_ADDONS,
  },
  {
    id: 'hs-grill-meal',
    name: 'وجبة كفتة وشيش طاووق',
    category: 'meals',
    categoryLabel: 'الوجبات',
    price: 195,
    unit: 'وجبة متكاملة',
    description:
      'أسياخ كفتة مشوية مع قطع شيش طاووق متبّلة فوق أرز بسمتي ذهبي بالزعفران، تُقدّم مع طحينة وسلطة بلدي وعيش ساخن.',
    ingredients: 'كفتة مشوية · شيش طاووق · أرز بسمتي · طحينة',
    image: GRILL_MEAL_IMAGE,
    inStock: true,
    isPopular: true,
    showQuantityOptions: false,
    availableAddons: MEAL_ADDONS,
  },
  {
    id: 'hs-beef-tajine',
    name: 'طاجن لحمة بالبصل المكرمل',
    category: 'tajines',
    categoryLabel: 'الطواجن',
    price: 210,
    unit: 'طاجن فخار',
    description:
      'قطع لحم طرية مطهوة ببطء في الفخار البلدي مع بصل قاورما مكرمل وصوص طماطم متبّل بالتوابل الشرقية.',
    ingredients: 'لحم بلدي · بصل مكرمل · توابل شرقية · فخار',
    image: CLAY_TAJINE_IMAGE,
    inStock: true,
    isSpicy: true,
    isPopular: true,
    showQuantityOptions: false,
    availableAddons: TAJINE_ADDONS,
  },
  {
    id: 'hs-kofta-sandwich',
    name: 'سندوتش كفتة حاتي بالطحينة',
    category: 'sandwiches',
    categoryLabel: 'السندوشات',
    price: 75,
    unit: 'ساندوتش',
    description:
      'أصابع كفتة مشوية على الفحم داخل عيش بلدي أو فينو بالسمسم مع بقدونس وطماطم ومخلل لفت وصوص طحينة كريمي.',
    ingredients: 'كفتة فحم · طحينة · بقدونس · مخلل بلدي',
    image: KOFTA_SANDWICH_IMAGE,
    inStock: true,
    isPopular: true,
    showQuantityOptions: false,
    availableAddons: SANDWICH_ADDONS,
  },
  {
    id: 'hs-family-tray',
    name: 'صينية حاتي الشيخ الملكية',
    category: 'trays',
    categoryLabel: 'الصواني',
    price: 950,
    unit: 'صينية عائلية',
    description:
      'صينية عائلية فاخرة تضم كفتة وريش ضاني وطرب وحمام محشي وفراخ مشوية وحواوشي على أرز بسمتي بالمكسرات مع الطحينة والسلطات.',
    ingredients: 'كفتة · ريش · حمام محشي · فراخ مشوية · حواوشي',
    image: FAMILY_TRAY_IMAGE,
    inStock: true,
    isPopular: true,
    discountPercent: 15,
    showQuantityOptions: false,
    availableAddons: GRILL_ADDONS,
  },
  {
    id: 'hs-grilled-chicken',
    name: 'فراخ مشوية على الفحم',
    category: 'chicken',
    categoryLabel: 'الفراخ',
    price: 290,
    unit: 'فرخة كاملة',
    description:
      'دجاجة كاملة متبّلة بخلطة حاتي السرية ومشوية على الفحم حتى القرمشة الذهبية، تُقدّم مع أرز بسمتي وثومية وليمون مشوي.',
    ingredients: 'فراخ طازجة · تتبيلة حاتي · أرز بسمتي · ثومية',
    image: GRILLED_CHICKEN_IMAGE,
    inStock: true,
    isPopular: true,
    showQuantityOptions: false,
    availableAddons: CHICKEN_ADDONS,
  },
];

export const COMBO_OFFER_PRODUCT: Product = {
  id: 'hs-family-tray',
  name: 'صينية حاتي الشيخ الملكية',
  category: 'trays',
  categoryLabel: 'عروض خاصة',
  price: 950,
  unit: 'صينية عائلية',
  description:
    'عرض العائلة بخصم 15%: تشكيلة فاخرة من الكفتة والريش والطرب والحمام المحشي والفراخ المشوية والحواوشي فوق أرز بسمتي بالمكسرات مع الطحينة والسلطات.',
  ingredients: 'كفتة · ريش · حمام محشي · فراخ مشوية · حواوشي',
  image: FAMILY_TRAY_IMAGE,
  inStock: true,
  isPopular: true,
  discountPercent: 15,
  showQuantityOptions: false,
  availableAddons: GRILL_ADDONS,
};

export const INITIAL_ORDERS: Order[] = [
  {
    id: '300',
    customerName: 'محمد حسن',
    phone: '01012345678',
    city: 'القاهرة',
    address: 'التجمع الخامس، شارع التسعين الشمالي، شقة 6',
    paymentMethod: 'delivery',
    notes: 'طحينة إضافية مع الطلب',
    items: [
      {
        productId: 'hs-mixed-grills',
        name: 'مشويات مشكّلة على الفحم',
        sizeLabel: 'نصف كيلو',
        addons: ['سلطة طحينة إضافية', 'عيش بلدي ساخن (4 أرغفة)'],
        price: 375,
        quantity: 1,
      },
      {
        productId: 'hs-kofta-sandwich',
        name: 'سندوتش كفتة حاتي بالطحينة',
        sizeLabel: 'ساندوتش',
        addons: [],
        price: 75,
        quantity: 1,
      },
    ],
    subtotal: 450,
    shippingFee: 35,
    total: 485,
    status: 'pending',
    createdAt: '2026-12-30T18:55:00.000Z',
  },
];
