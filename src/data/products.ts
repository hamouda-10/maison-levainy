export type ProductCategory = 'all' | 'bread' | 'viennoiserie' | 'patisserie' | 'coffee-boxes';

export interface BakeryProduct {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  priceEgp: number;
  weightOrSize: string;
  bakingNote: string;
  image: string;
  inTourNode?: number;
  featured?: boolean;
}

const IMG_SOURDOUGH = '/src/assets/images/bakery_sourdough_loaf_1797526209582.jpg';
const IMG_CROISSANT = '/src/assets/images/bakery_butter_croissant_1797526216604.jpg';
const IMG_BAGUETTE = '/src/assets/images/bakery_french_baguettes_1797526209902.jpg';
const IMG_PATISSERIE = '/src/assets/images/bakery_canele_patisserie_1797526212358.jpg';
const IMG_ALMOND = '/src/assets/images/bakery_almond_danish_1797526211506.jpg';
const IMG_CAFE_BOX = '/src/assets/images/bakery_cafe_morning_box_1797526211521.jpg';

export const CATEGORY_TABS: { id: ProductCategory; label: string }[] = [
  { id: 'all', label: 'جميع المخبوزات' },
  { id: 'bread', label: 'الخبز الريفي والباجيت' },
  { id: 'viennoiserie', label: 'الكرواسون والفينوازري' },
  { id: 'patisserie', label: 'الحلويات الفرنسية' },
  { id: 'coffee-boxes', label: 'القهوة والصناديق' },
];

export const BAKERY_PRODUCTS: BakeryProduct[] = [
  {
    id: 'country-loaf',
    name: 'خبز ريفي بالخميرة الطبيعية',
    subtitle: 'Pain de Campagne',
    description: 'رغيف مخمّر طبيعياً لمدة 72 ساعة بدقيق القمح الحجري، بقشرة داكنة مقرمشة ولب مفتوح غني بالنكهة.',
    category: 'bread',
    categoryLabel: 'الخبز الريفي',
    priceEgp: 145,
    weightOrSize: '750 جم',
    bakingNote: 'مخبوز على الحجر · تخمير 72 ساعة',
    image: IMG_SOURDOUGH,
    inTourNode: 3,
    featured: true,
  },
  {
    id: 'croissant',
    name: 'كرواسون كلاسيك بالزبدة',
    subtitle: 'Croissant au Beurre',
    description: '27 طبقة مورّقة بالزبدة الفرنسية الفاخرة، يخرج ذهبياً ومقرمشاً من الفرن كل صباح في السادسة.',
    category: 'viennoiserie',
    categoryLabel: 'فينوازري',
    priceEgp: 75,
    weightOrSize: '85 جم',
    bakingNote: 'زبدة فرنسية 84% · 27 طبقة',
    image: IMG_CROISSANT,
    inTourNode: 3,
    featured: true,
  },
  {
    id: 'baguette',
    name: 'باجيت فرنسي تقليدي',
    subtitle: 'Baguette de Tradition',
    description: 'قشرة ذهبية مقرمشة ولب كريمي خفيف، يُخبز على دفعات طوال الصباح ليبقى ساخناً.',
    category: 'bread',
    categoryLabel: 'الخبز الريفي',
    priceEgp: 65,
    weightOrSize: '280 جم',
    bakingNote: 'دقيق T65 · مخبوز بالبخار',
    image: IMG_BAGUETTE,
    inTourNode: 3,
    featured: true,
  },
  {
    id: 'canele',
    name: 'كانوليه بوردو الأصلي',
    subtitle: 'Canelé Bordelais',
    description: 'قالب نحاسي تقليدي يمنحه قشرة كراميل داكنة ومقرمشة مع قلب ناعم بنكهة فانيليا مدغشقر.',
    category: 'patisserie',
    categoryLabel: 'حلويات فرنسية',
    priceEgp: 70,
    weightOrSize: '65 جم',
    bakingNote: 'فانيليا طبيعية · قشرة كراميل',
    image: IMG_PATISSERIE,
    inTourNode: 3,
    featured: true,
  },
  {
    id: 'pain-au-chocolat',
    name: 'بان أو شوكولا فاخر',
    subtitle: 'Pain au Chocolat',
    description: 'عجينة كرواسون مورّقة محشوة بعمودين من الشوكولاتة الداكنة البلجيكية 70% كاكاو.',
    category: 'viennoiserie',
    categoryLabel: 'فينوازري',
    priceEgp: 85,
    weightOrSize: '95 جم',
    bakingNote: 'شوكولاتة داكنة 70% · زبدة طبيعية',
    image: IMG_CROISSANT,
    featured: true,
  },
  {
    id: 'almond-croissant',
    name: 'كرواسون باللوز المحمّص',
    subtitle: 'Croissant aux Amandes',
    description: 'كرواسون مخبوز مرتين، محشو بكريمة اللوز الفرانجيبان ومغطى بشرائح اللوز المحمّص والسكر الناعم.',
    category: 'viennoiserie',
    categoryLabel: 'فينوازري',
    priceEgp: 110,
    weightOrSize: '125 جم',
    bakingNote: 'كريمة لوز طازجة · لوز محمّص',
    image: IMG_ALMOND,
    featured: true,
  },
  {
    id: 'olive-rosemary-loaf',
    name: 'خبز الزيتون وإكليل الجبل',
    subtitle: 'Pain aux Olives & Romarin',
    description: 'رغيف ساوردو عطري محشو بزيتون كالاماتا وأوراق إكليل الجبل الطازج وزيت الزيتون البكر.',
    category: 'bread',
    categoryLabel: 'الخبز الريفي',
    priceEgp: 165,
    weightOrSize: '650 جم',
    bakingNote: 'زيتون كالاماتا · إكليل الجبل',
    image: IMG_BAGUETTE,
  },
  {
    id: 'walnut-fig-loaf',
    name: 'خبز الجوز والتين المحمّص',
    subtitle: 'Pain Noix & Figues',
    description: 'مثالي مع الجبن والزبدة، يجمع بين حلاوة التين المجفف وقرمشة الجوز المحمّص في عجينة القمح الكامل.',
    category: 'bread',
    categoryLabel: 'الخبز الريفي',
    priceEgp: 185,
    weightOrSize: '700 جم',
    bakingNote: 'قمح كامل · جوز وتين طبيعي',
    image: IMG_SOURDOUGH,
  },
  {
    id: 'butter-brioche',
    name: 'بريوش فرنسي بالزبدة',
    subtitle: 'Brioche Nanterre',
    description: 'قوام قطني غني بالزبدة والبيض البلدي، مثالي للإفطار والفرنش توست الصباحي.',
    category: 'bread',
    categoryLabel: 'الخبز الريفي',
    priceEgp: 175,
    weightOrSize: '500 جم',
    bakingNote: 'زبدة فرنسية · تخمير بطيء',
    image: IMG_SOURDOUGH,
  },
  {
    id: 'cinnamon-cardamom-roll',
    name: 'رول القرفة والهيل',
    subtitle: 'Brioche Cannelle Cardamome',
    description: 'لفائف بريوش ناعمة مع زبدة القرفة السيلانية والهيل المطحون طازجاً ورشة سكر لؤلؤي.',
    category: 'viennoiserie',
    categoryLabel: 'فينوازري',
    priceEgp: 90,
    weightOrSize: '110 جم',
    bakingNote: 'قرفة سيلانية · هيل طازج',
    image: IMG_ALMOND,
  },
  {
    id: 'berry-vanilla-danish',
    name: 'دانيش التوت والفانيليا',
    subtitle: 'Danoise aux Baies',
    description: 'عجينة مورّقة مقرمشة بقلب كاسترد الفانيليا الحريري وتوت طازج موسمي ورشة فستق.',
    category: 'viennoiserie',
    categoryLabel: 'فينوازري',
    priceEgp: 105,
    weightOrSize: '115 جم',
    bakingNote: 'توت طازج · كاسترد فانيليا',
    image: IMG_ALMOND,
  },
  {
    id: 'lemon-meringue-tart',
    name: 'تارت الليمون والمرينغ',
    subtitle: 'Tarte au Citron Meringuée',
    description: 'عجينة سابليه بالزبدة محشوة بكريمة الليمون المنعشة ومغطاة بمرينغ إيطالي محمّر باللهب.',
    category: 'patisserie',
    categoryLabel: 'حلويات فرنسية',
    priceEgp: 125,
    weightOrSize: '130 جم',
    bakingNote: 'عصير ليمون طازج · مرينغ محمّر',
    image: IMG_PATISSERIE,
  },
  {
    id: 'chocolate-eclair',
    name: 'إكلير الشوكولاتة الداكنة',
    subtitle: 'Éclair au Chocolat Noir',
    description: 'عجينة شو خفيفة محشوة بكريمة الشوكولاتة الفرنسية الداكنة ومغطاة بطبقة جليز لامعة.',
    category: 'patisserie',
    categoryLabel: 'حلويات فرنسية',
    priceEgp: 115,
    weightOrSize: '100 جم',
    bakingNote: 'كاكاو فرنسي · كريمة طازجة',
    image: IMG_PATISSERIE,
  },
  {
    id: 'cafe-creme',
    name: 'كافيه كريم باريسي',
    subtitle: 'Café Crème',
    description: 'إسبريسو محمّص بعناية مع حليب مبخّر ناعم ورغوة كريمية متوازنة.',
    category: 'coffee-boxes',
    categoryLabel: 'قهوة وصناديق',
    priceEgp: 95,
    weightOrSize: '250 مل',
    bakingNote: 'حبوب أرابيكا 100% · تحميص متوسط',
    image: IMG_CAFE_BOX,
    inTourNode: 3,
  },
  {
    id: 'coffee-croissant',
    name: 'ثنائي الصباح: قهوة وكرواسون',
    subtitle: 'Formule Matin',
    description: 'كوب كافيه كريم ساخن مع قطعة كرواسون بالزبدة خرجت للتو من الفرن.',
    category: 'coffee-boxes',
    categoryLabel: 'قهوة وصناديق',
    priceEgp: 155,
    weightOrSize: 'كوب + قطعة',
    bakingNote: 'عرض ركن النافذة المفضل',
    image: IMG_CAFE_BOX,
    inTourNode: 4,
  },
  {
    id: 'paris-morning-box',
    name: 'صندوق الإفطار الباريسي الفاخر',
    subtitle: 'Coffret Petit-Déjeuner',
    description: 'تشكيلة مختارة من 6 قطع طازجة: 2 كرواسون زبدة، 2 بان أو شوكولا، كرواسون لوز، ورول قرفة وهيل.',
    category: 'coffee-boxes',
    categoryLabel: 'قهوة وصناديق',
    priceEgp: 420,
    weightOrSize: '6 قطع طازجة',
    bakingNote: 'تغليف هدايا فاخر · توصيل مجاني مع أي إضافة',
    image: IMG_CAFE_BOX,
    featured: true,
  },
];

export const PRODUCT_MAP: Record<string, BakeryProduct> = Object.fromEntries(
  BAKERY_PRODUCTS.map((p) => [p.id, p]),
);

export function formatEgp(amount: number): string {
  return `${Math.round(amount).toLocaleString('en-US')} ج.م`;
}
