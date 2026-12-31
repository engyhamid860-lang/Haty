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

export const HERO_COMBO_IMAGE = assetUrl('src/assets/images/hero_spicy_combo_1798687096711.jpg');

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
  kicker: 'عرض خاص لفترة محدودة',
  title: 'كومبو البرجر الحار · خصم 20%',
  subtitle: 'برجر حار + بطاطس مقرمشة + مشروب بارد',
  ctaText: 'اطلب العرض',
  image: HERO_COMBO_IMAGE,
  linkedProductId: 'hs-spicy-combo',
};

const BURGER_ADDONS: AddonOption[] = [
  { id: 'cheese', label: 'إضافة جبن شيدر', price: 25 },
  { id: 'patty', label: 'قطعة لحم إضافية', price: 65 },
  { id: 'sauce', label: 'صوص حياتي الخاص', price: 15 },
];

const CHICKEN_ADDONS: AddonOption[] = [
  { id: 'cheese', label: 'إضافة جبن شيدر', price: 25 },
  { id: 'jalapeno', label: 'شرائح هلابينو حارة', price: 15 },
  { id: 'sauce', label: 'صوص سبايسي إضافي', price: 15 },
];

const PIZZA_ADDONS: AddonOption[] = [
  { id: 'extra-mozz', label: 'جبن موزاريلا مضاعف', price: 35 },
  { id: 'truffle', label: 'زيت ترافل وزعتر بري', price: 30 },
  { id: 'ranch', label: 'صوص رانش جانبي', price: 15 },
];

const SIDE_ADDONS: AddonOption[] = [
  { id: 'cheddar-dip', label: 'غموس جبن ساخن', price: 25 },
  { id: 'spicy-dust', label: 'بهارات حارة مدخنة', price: 10 },
];

const DRINK_ADDONS: AddonOption[] = [
  { id: 'lime', label: 'شرائح ليمون ونعناع طازج', price: 10 },
  { id: 'extra-ice', label: 'ثلج إضافي مع شراب مركز', price: 10 },
];

export const DEFAULT_GOOGLE_REVIEW_URL =
  'https://www.google.com/search?q=%D8%AD%D8%A7%D8%AA%D9%8A+%D8%A7%D9%84%D8%B4%D9%8A%D8%AE+reviews';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: 'حياتي الشيخ',
  logoImage: assetUrl('assets/aistudio/images_334da44e.png'),
  googleReviewUrl: DEFAULT_GOOGLE_REVIEW_URL,
  whatsappNumber: '01000000000',
  workingHoursEnabled: true,
  openingTime: '12:00',
  closingTime: '02:00',
  closedMessage: 'المحل مغلق حالياً، نستقبل الطلبات خلال مواعيد العمل.',
};

export const INITIAL_BANNERS: BannerSlide[] = [
  {
    id: 'bn-spicy-combo',
    kicker: 'عرض لفترة محدودة',
    title: 'كومبو البرجر',
    highlight: 'الحار',
    subtitle: 'برجر حار + بطاطس مقرمشة + مشروب بارد مثلج',
    badgeText: 'خصم 20%',
    ctaText: 'اطلب الآن',
    image: HERO_COMBO_IMAGE,
    linkedProductId: 'hs-spicy-combo',
  },
  {
    id: 'bn-double-beef',
    kicker: 'الأكثر مبيعاً',
    title: 'دبل بيف',
    highlight: 'سماش',
    subtitle: 'شريحتا لحم أنجوس مع جبن شيدر ثلاثي وبصل مكرمل',
    badgeText: 'طازج يومياً',
    ctaText: 'جرّبه الآن',
    image: assetUrl('src/assets/images/food_double_beef_1798687096970.jpg'),
    linkedProductId: 'hs-double-beef',
  },
  {
    id: 'bn-pizza-night',
    kicker: 'مخبوزة على الحطب',
    title: 'بيتزا بيبروني',
    highlight: 'الإيطالية',
    subtitle: 'عجينة مخمرة 48 ساعة مع موزاريلا طازجة وريحان',
    badgeText: 'خصم 15%',
    ctaText: 'اطلبها الآن',
    image: assetUrl('src/assets/images/food_artisan_pizza_1798687098039.jpg'),
    linkedProductId: 'hs-pepperoni-pizza',
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'hs-cheese-burger',
    name: 'تشيز برجر كلاسيك',
    category: 'burgers',
    categoryLabel: 'برجر',
    price: 165,
    unit: 'ساندوتش',
    description:
      'شريحة لحم أنجوس مشوية على اللهب مع جبن الشيدر الذائب وخس طازج وطماطم ومخلل وصوص حياتي الخاص داخل خبز بريوش بالسمسم.',
    ingredients: 'لحم أنجوس · جبن شيدر · خس طازج · صوص خاص',
    image: assetUrl('src/assets/images/food_cheese_burger_1798687096442.jpg'),
    inStock: true,
    isPopular: true,
    availableAddons: BURGER_ADDONS,
  },
  {
    id: 'hs-spicy-chicken',
    name: 'سبايسي تشيكن برجر',
    category: 'chicken',
    categoryLabel: 'دجاج',
    price: 185,
    unit: 'ساندوتش',
    description:
      'قطعة دجاج مقرمشة متبّلة بتوليفة الفلفل المدخن مع خس مقرمش وطماطم ومخلل وصوص أيولي حار يمنحك قرمشة مثالية ونكهة لا تُنسى.',
    ingredients: 'دجاج مقرمش حار · شيدر · مخلل · صوص سبايسي',
    image: assetUrl('src/assets/images/food_spicy_chicken_1798687096658.jpg'),
    inStock: true,
    isSpicy: true,
    isPopular: true,
    availableAddons: CHICKEN_ADDONS,
  },
  {
    id: 'hs-double-beef',
    name: 'دبل بيف سماش',
    category: 'burgers',
    categoryLabel: 'برجر',
    price: 225,
    unit: 'ساندوتش دبل',
    description:
      'شريحتان من لحم السماش المحمّر بحواف مقرمشة مع ثلاث طبقات جبن شيدر ذائب وبصل مكرمل وصوص مدخن في خبز بريوش دافئ.',
    ingredients: 'شريحتا لحم سماش · شيدر مضاعف · بصل مكرمل',
    image: assetUrl('src/assets/images/food_double_beef_1798687096970.jpg'),
    inStock: true,
    isPopular: true,
    availableAddons: BURGER_ADDONS,
  },
  {
    id: 'hs-pepperoni-pizza',
    name: 'بيتزا بيبروني بالحطب',
    category: 'pizza',
    categoryLabel: 'بيتزا',
    price: 260,
    unit: 'حجم وسط',
    description:
      'عجينة مخمّرة ٤٨ ساعة مخبوزة على الحطب مع صلصة طماطم إيطالية وجبن موزاريلا طازج وشرائح بيبروني فاخرة وأوراق ريحان.',
    ingredients: 'موزاريلا طازجة · بيبروني فاخر · ريحان · عجينة حطب',
    image: assetUrl('src/assets/images/food_artisan_pizza_1798687098039.jpg'),
    inStock: true,
    isSpicy: true,
    isPopular: true,
    discountPercent: 15,
    availableAddons: PIZZA_ADDONS,
  },
  {
    id: 'hs-cheddar-fries',
    name: 'بطاطس شيدر مقرمشة',
    category: 'fries',
    categoryLabel: 'بطاطس',
    price: 75,
    unit: 'حصة واحدة',
    description:
      'أصابع بطاطس ذهبية متبّلة بالأعشاب مغطاة بصوص جبن الشيدر الساخن مع غموس خاص من اختيارك.',
    ingredients: 'بطاطس طازجة · جبن شيدر ذائب · أعشاب',
    image: assetUrl('src/assets/images/food_crispy_fries_1798687097642.jpg'),
    inStock: true,
    isPopular: true,
    availableAddons: SIDE_ADDONS,
  },
  {
    id: 'hs-iced-cola',
    name: 'مشروب حياتي المنعش',
    category: 'drinks',
    categoryLabel: 'مشروبات',
    price: 45,
    unit: 'كوب مثلج',
    description:
      'مشروب غازي بارد يُقدّم مع ثلج مجروش وشريحة ليمون طازجة ونعناع منعش ليكمل وجبتك.',
    ingredients: 'كولا فاخرة · ثلج مجروش · ليمون طازج',
    inStock: true,
    isDrinkIllustration: true,
    availableAddons: DRINK_ADDONS,
  },
];

export const COMBO_OFFER_PRODUCT: Product = {
  id: 'hs-spicy-combo',
  name: 'كومبو البرجر الحار',
  category: 'burgers',
  categoryLabel: 'عروض خاصة',
  price: 245,
  unit: 'وجبة متكاملة',
  description:
    'عرض لفترة محدودة بخصم 20%: برجر حار مشوي على اللهب بالهلابينو والشيدر مع بطاطس مقرمشة ومشروب بارد مثلج.',
  ingredients: 'برجر حار · بطاطس ذهبية · مشروب بارد مثلج',
  image: HERO_COMBO_IMAGE,
  inStock: true,
  isSpicy: true,
  isPopular: true,
  discountPercent: 20,
  availableAddons: BURGER_ADDONS,
};

export const INITIAL_ORDERS: Order[] = [
  {
    id: '300',
    customerName: 'محمد حسن',
    phone: '01012345678',
    city: 'القاهرة',
    address: 'التجمع الخامس، شارع التسعين الشمالي، شقة 6',
    paymentMethod: 'cod',
    notes: 'بدون بصل في الساندوتش الأول',
    items: [
      {
        productId: 'hs-spicy-combo',
        name: 'كومبو البرجر الحار',
        sizeLabel: 'كبير',
        addons: ['إضافة جبن شيدر', 'صوص حياتي الخاص'],
        price: 335,
        quantity: 1,
      },
      {
        productId: 'hs-cheddar-fries',
        name: 'بطاطس شيدر مقرمشة',
        sizeLabel: 'عادي',
        addons: [],
        price: 75,
        quantity: 1,
      },
    ],
    subtotal: 410,
    shippingFee: 35,
    total: 445,
    status: 'pending',
    createdAt: '2026-12-30T18:55:00.000Z',
  },
];
