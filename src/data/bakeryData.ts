export type SwitchKey = 'lights' | 'ovens' | 'lamps' | 'bread' | 'door';

export interface NodePhotos {
  base: string;
  lights?: string;
  ovens?: string;
  lamps?: string;
  bread?: string;
  door?: string;
  lightsBoth?: string;
}

export interface NodeSpec {
  id: number;
  name: string;
  heading: string;
  desc: string;
  isWide: boolean;
  switches: SwitchKey[];
  photos: NodePhotos;
}

export interface PinSpec {
  id: string;
  node: number;
  type: 'room' | 'dot';
  x: number;
  y: number;
  title: string;
  text: string;
  targetNode?: number;
  productId?: string;
  priceEgp?: number;
}

export interface ClipSpec {
  id: number;
  url: string;
  table: number[];
}

export interface MinimapWaypoint {
  pos: number;
  x: number;
  y: number;
  heading: number;
}

export const SWITCH_LABELS: Record<SwitchKey, string> = {
  lights: 'الإضاءة',
  ovens: 'الأفران',
  lamps: 'مصابيح الشارع',
  bread: 'الخبز الطازج',
  door: 'الباب الرئيسي',
};

export function resizePhotoUrl(rawUrl: string, customWidth?: number): string {
  const shortSide = typeof window !== 'undefined' ? Math.min(window.screen.width, window.screen.height) : 1080;
  const w = customWidth ?? (shortSide < 700 ? 1920 : 3072);
  return `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(rawUrl)}&w=${w}&q=86`;
}

export const NODES: NodeSpec[] = [
  {
    id: 0,
    name: 'المخطط',
    heading: 'المخطط',
    desc: 'باب واحد وأربع غرف. اختر الغرفة وابدأ جولتك بالداخل.',
    isWide: false,
    switches: [],
    photos: {
      base: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031553_d9444395-c390-43ae-986b-1cf9208aca57.png',
    },
  },
  {
    id: 1,
    name: 'المخبز',
    heading: 'المخبز',
    desc: 'السقف مكشوف والأفران مشتعلة. جرّب المفاتيح، أو اختر غرفة وتجوّل بداخلها.',
    isWide: false,
    switches: ['lights', 'ovens', 'lamps', 'bread', 'door'],
    photos: {
      base: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031404_7f5b8a52-bf50-4e38-9ff1-fecc4f71cabc.b9c161cbffcf8545fdff69a005b51b71f0061ea1f5561c792bbd6bff6edba300.png',
      lights: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031611_e3745cd5-0b7a-4915-b71a-d72b4532be38.f894eaab7bd4633d9aba4e3a586d80550522c672009637d583921486dd0738c4.png',
      ovens: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031612_37ffd36f-18ec-4e11-a633-454971c656d5.dbc2415f255666e0aed8a054e6d8dfc6593342d5c9ea24d24ff57f78357c3cd3.png',
      lamps: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031656_982a6a95-13f5-4ff1-b8e9-87e9cf1baec1.a29ef5879c909f4f9e33c6f38ccaf40acd1c6628f31ffb13e7ac2f8fbc234785.png',
      bread: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031721_7794d93a-72cd-4c8c-8926-0a500e905d12.4cae9aca4227cc93d04e33737055640413610f6f637fba982ab6f2b156914f2c.png',
      door: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031740_f92fc852-c7c8-4356-9df9-2baa95beacb2.f65cd9401a728ff5f3f030d3e821174d7734c7e0b28978a15711d51ad12bdaa3.png',
      lightsBoth: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_032641_c6818ad7-d605-46c5-b291-8dc783ccc49f.ee5effb8698ec7dcd636ed4741524c94d8835cee91065f469e640b543a12d218.png',
    },
  },
  {
    id: 2,
    name: 'الباب الرئيسي',
    heading: 'الباب الرئيسي',
    desc: 'تشتعل الأفران في الخامسة، ويُفتح الباب في السابعة. عطلتنا يوم الإثنين.',
    isWide: true,
    switches: ['lights', 'lamps', 'door'],
    photos: {
      base: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031416_51b620b8-0fa8-49b8-b3f7-2e2b99e58e43.png',
      lights: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031733_9faca571-710f-4bc3-b9d6-6d354210bfb4.7d73c6646429e52b9a41a5222d66aebc65628ad277ddb9f5a45c024e4e320bd2.png',
      lamps: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031735_f686155d-0979-461f-a0d6-0852c262b42a.2026791b9a2a363aa79cecaed6a74f0629da9edf1a1a4c2af81483b5dbade49d.png',
      door: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031739_c72535f6-89cd-4b8e-98a6-7fcac87f7217.4248700f29c61d13a2b1e6f1e67f6aad0249b508166628d207fdee5354c197f1.png',
      lightsBoth: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_032724_f1b31b83-7f23-4996-9858-c33983bdcee8.5c924de2a6cd29c6c5b895064c1a7c3bcd7bb26199a3218cdfd26f82c85a9d03.png',
    },
  },
  {
    id: 3,
    name: 'منصة العرض',
    heading: 'منصة العرض',
    desc: 'مخبوزات دافئة في السابعة، وتنفد قبل الظهيرة. اضغط على النقاط لملء صندوقك.',
    isWide: true,
    switches: ['lights', 'bread'],
    photos: {
      base: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031417_0d417cbb-8ec3-401e-9088-6fdc73ed9cb8.png',
      lights: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031755_52d09a4d-06d2-4fb3-b086-e00dd4778663.43f94e9f3691576874692a98b80c8dd2f2519722b4eff6f21347a1785082e7e7.png',
      bread: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031826_223e1481-d7d8-4a99-95e0-ed8b1f164e5c.7df85e78906364e72d7d6961e242c9803b7022a7e949a1f6d2d6d048ca119a4a.png',
      lightsBoth: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_032701_d893d190-060c-45a5-ae17-125cd31b1bb8.ba56e924ba70d155f6a0be59651d23c406194d32c70842d27a8102a23d1aeef5.png',
    },
  },
  {
    id: 4,
    name: 'ركن النافذة',
    heading: 'ركن النافذة',
    desc: 'احجزه باكراً، واستمتع بهدوء الصباح حتى آخر قطعة كرواسون.',
    isWide: true,
    switches: ['lights'],
    photos: {
      base: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031415_e0573fc2-f2b5-46fb-b660-0e48f52a93ea.png',
      lights: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031834_92c5acb2-8cce-4be7-815d-7528c34f5526.5bfbed3c2b6cf8154f73ffe94b57d8ea4516c371fe85a12b6e339c5161931c01.png',
    },
  },
  {
    id: 5,
    name: 'غرفة العجين',
    heading: 'غرفة العجين',
    desc: 'ثلاثة أيام من الصبر والتخمير الهادئ على طاولة بلوط واحدة.',
    isWide: true,
    switches: ['lights', 'ovens'],
    photos: {
      base: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031416_22452ba0-fad9-4471-b61e-546a804f3a17.png',
      lights: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031842_3ccd6bd1-d5cf-4e44-a033-a159f7e39ecb.46a0866a9ddf59ca3b821249314d9f9d04429153625d7358b4b6d23fda20826f.png',
      ovens: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031847_fcda6afa-eb6e-482e-a28a-d2f222f8e7dd.42dba946e00513f1a18cc940a1d92efdd8ab4ee24e8de2154777fedf74f7c723.png',
    },
  },
  {
    id: 6,
    name: 'الأفران',
    heading: 'الأفران',
    desc: 'ثلاثة طوابق من الحجر الساخن. تعمل منذ الخامسة كل صباح.',
    isWide: true,
    switches: ['lights', 'ovens', 'bread'],
    photos: {
      base: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031414_0ee18b8a-a527-4d33-a4fc-b98d5b514ea6.png',
      lights: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031856_f9c276cf-7595-4778-858f-9ebd0d752829.b7e898bc4f0c28d5b138e9e08770551dfb6b4249bd289c22d1e6de122351d84b.png',
      ovens: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031853_269d2d42-0fd3-4620-b2a5-159bb5956c85.439cf1acfd517c97f83ddf49a1d98081a3fad8758f4000b0c5e6a6343f49c1fe.png',
      bread: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031903_0b94fd63-0452-4dff-8c2c-165ba42b6834.4891b6a4b27f708fd620ca1933b537d01aaa6faf599575e964efb26c0044d683.png',
      lightsBoth: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_032649_323e6e42-b1fa-4380-95c3-cca96b292caa.e8bd17112aa84f6c10b6c086cf3588cde9bf354dc91281ab3d0408e4cc38f0cd.png',
    },
  },
];

export const PINS: PinSpec[] = [
  // Node 0: Plan
  { id: 'p0-2', node: 0, type: 'room', x: 0.481, y: 0.835, title: 'الباب الرئيسي', text: '', targetNode: 2 },
  { id: 'p0-3', node: 0, type: 'room', x: 0.59, y: 0.655, title: 'منصة العرض', text: '', targetNode: 3 },
  { id: 'p0-4', node: 0, type: 'room', x: 0.35, y: 0.655, title: 'ركن النافذة', text: '', targetNode: 4 },
  { id: 'p0-5', node: 0, type: 'room', x: 0.385, y: 0.275, title: 'غرفة العجين', text: '', targetNode: 5 },
  { id: 'p0-6', node: 0, type: 'room', x: 0.635, y: 0.33, title: 'الأفران', text: '', targetNode: 6 },

  // Node 1: Bakery (3D view)
  { id: 'p1-2', node: 1, type: 'room', x: 0.405, y: 0.8, title: 'الباب الرئيسي', text: '', targetNode: 2 },
  { id: 'p1-3', node: 1, type: 'room', x: 0.585, y: 0.49, title: 'منصة العرض', text: '', targetNode: 3 },
  { id: 'p1-4', node: 1, type: 'room', x: 0.315, y: 0.445, title: 'ركن النافذة', text: '', targetNode: 4 },
  { id: 'p1-5', node: 1, type: 'room', x: 0.42, y: 0.29, title: 'غرفة العجين', text: '', targetNode: 5 },
  { id: 'p1-6', node: 1, type: 'room', x: 0.69, y: 0.27, title: 'الأفران', text: '', targetNode: 6 },

  // Node 2: Front door
  { id: 'p2-3', node: 2, type: 'room', x: 0.461, y: 0.62, title: 'منصة العرض', text: '', targetNode: 3 },
  {
    id: 'p2-d1',
    node: 2,
    type: 'dot',
    x: 0.914,
    y: 0.565,
    title: 'نفتح في السابعة',
    text: 'من الثلاثاء إلى الأحد، من 7:00 صباحاً حتى 6:00 مساءً. يُطفأ المصباح فور فتح الباب.',
  },
  {
    id: 'p2-d2',
    node: 2,
    type: 'dot',
    x: 1.079,
    y: 0.827,
    title: 'جولة الصباح',
    text: 'سلتان من الخبز الساخن تصلان إلى الجيران قبل الثامنة صباحاً كل يوم.',
  },

  // Node 3: Counter
  {
    id: 'p3-d1',
    node: 3,
    type: 'dot',
    x: 0.4,
    y: 0.309,
    title: 'خبز ريفي طبيعي',
    text: 'مخمّر طبيعياً لمدة 72 ساعة، بقشرة داكنة مقرمشة ولب طري ومفتوح.',
    productId: 'country-loaf',
    priceEgp: 145,
  },
  {
    id: 'p3-d2',
    node: 3,
    type: 'dot',
    x: 0.65,
    y: 0.446,
    title: 'كرواسون بالزبدة',
    text: 'مورّق وغني بالزبدة الفرنسية الفاخرة، بطبقات هشة تذوب في الفم.',
    productId: 'croissant',
    priceEgp: 75,
  },
  {
    id: 'p3-d3',
    node: 3,
    type: 'dot',
    x: 0.793,
    y: 0.576,
    title: 'كانوليه بوردو',
    text: 'قشرة مكرملة مقرمشة وقلب ناعم غني بكاسترد الفانيليا الطبيعية.',
    productId: 'canele',
    priceEgp: 70,
  },
  {
    id: 'p3-d4',
    node: 3,
    type: 'dot',
    x: 0.771,
    y: 0.364,
    title: 'باجيت تقليدي',
    text: 'قشرة ذهبية مقرمشة ولب كريمي خفيف، يُستمتع به طازجاً قبل الغداء.',
    productId: 'baguette',
    priceEgp: 65,
  },
  {
    id: 'p3-d5',
    node: 3,
    type: 'dot',
    x: 1.031,
    y: 0.446,
    title: 'كافيه كريم',
    text: 'إسبريسو غني مع حليب مبخّر ناعم ورغوة حريرية خفيفة.',
    productId: 'cafe-creme',
    priceEgp: 95,
  },

  // Node 4: Window seat
  {
    id: 'p4-d1',
    node: 4,
    type: 'dot',
    x: 0.486,
    y: 0.647,
    title: 'قهوة وكرواسون',
    text: 'كوب كافيه كريم مع كرواسون دافئ، وساعة كاملة من الهدوء الصباحي.',
    productId: 'coffee-croissant',
    priceEgp: 155,
  },
  {
    id: 'p4-d2',
    node: 4,
    type: 'dot',
    x: -0.029,
    y: 0.674,
    title: 'المقعد الطويل',
    text: 'يتسع لستة أشخاص، أو لاثنين مع كوب قهوة وصحيفة الصباح.',
  },
  { id: 'p4-5', node: 4, type: 'room', x: 0.879, y: 0.5, title: 'غرفة العجين', text: '', targetNode: 5 },

  // Node 5: Dough room
  {
    id: 'p5-d1',
    node: 5,
    type: 'dot',
    x: 0.521,
    y: 0.642,
    title: '72 ساعة تخمير',
    text: 'التخمير البارد الطويل يمنح العجين نكهته العميقة وقوامه الخفيف الهش.',
  },
  {
    id: 'p5-d2',
    node: 5,
    type: 'dot',
    x: 0.093,
    y: 0.353,
    title: 'سلال القصب',
    text: 'يرتاح كل رغيف طوال الليل في سلّته الخاصة، فتترك عليه تلك الحلقات المميزة.',
  },
  {
    id: 'p5-d3',
    node: 5,
    type: 'dot',
    x: 0.929,
    y: 0.5,
    title: '27 طبقة مورّقة',
    text: 'عجين وزبدة فرنسية يُفردان ويُطويان ثلاث مرات بدقة متناهية.',
  },
  { id: 'p5-6', node: 5, type: 'room', x: 0.514, y: 0.3, title: 'الأفران', text: '', targetNode: 6 },

  // Node 6: Ovens
  {
    id: 'p6-d1',
    node: 6,
    type: 'dot',
    x: 0.5,
    y: 0.571,
    title: '212 درجة مئوية',
    text: 'حجر ساخن بالأسفل، وبخار لأول عشر دقائق، ثم تحمير جاف يمنح القشرة لونها الداكن.',
  },
  {
    id: 'p6-d2',
    node: 6,
    type: 'dot',
    x: 0.079,
    y: 0.456,
    title: 'باجيت من الفرن',
    text: 'خرج للتو من الرف الحجري، ولا يزال يصدر صوت القرمشة الدافئ.',
    productId: 'baguette',
    priceEgp: 65,
  },
  {
    id: 'p6-d3',
    node: 6,
    type: 'dot',
    x: 1.05,
    y: 0.593,
    title: 'كرواسون السادسة',
    text: 'من صينية السادسة صباحاً مباشرة. انتبه للبخار الساخن.',
    productId: 'croissant',
    priceEgp: 75,
  },
];

export const CLIPS: ClipSpec[] = [
  {
    id: 0,
    url: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031904_f8a21ef4-a1f4-491e-ac64-1ec19395843b.mp4',
    table: [0.0, 0.0752, 0.1355, 0.1923, 0.2465, 0.2988, 0.3509, 0.4037, 0.4558, 0.507, 0.5584, 0.6109, 0.664, 0.7185, 0.7787, 0.8596, 1.0],
  },
  {
    id: 1,
    url: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031924_7e95259f-067b-488e-9796-4105ab1de9ac.mp4',
    table: [0.0, 0.0864, 0.1572, 0.2316, 0.3049, 0.3635, 0.415, 0.4637, 0.5114, 0.5587, 0.6061, 0.6539, 0.7027, 0.7532, 0.8074, 0.8697, 1.0],
  },
  {
    id: 2,
    url: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031606_b1716cde-a208-4d0c-adda-ac81bbddc383.mp4',
    table: [0.0, 0.058, 0.1126, 0.1657, 0.2189, 0.2717, 0.3237, 0.3766, 0.4318, 0.4876, 0.5429, 0.6, 0.6596, 0.7196, 0.7832, 0.8607, 1.0],
  },
  {
    id: 3,
    url: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031609_37f8b042-8f7f-47a4-8910-2cb437b73051.mp4',
    table: [0.0, 0.0679, 0.13, 0.1908, 0.2496, 0.3064, 0.363, 0.4199, 0.4757, 0.5312, 0.5882, 0.6454, 0.7024, 0.7619, 0.8255, 0.894, 1.0],
  },
  {
    id: 4,
    url: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031610_58d3d019-9a98-4d31-a0f2-c49a6b5a98f5.mp4',
    table: [0.0, 0.0623, 0.1181, 0.1718, 0.2244, 0.2761, 0.3276, 0.3803, 0.4349, 0.4916, 0.5493, 0.6068, 0.6635, 0.7213, 0.7869, 0.8668, 1.0],
  },
  {
    id: 5,
    url: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261217_031608_4b17baf4-650e-41eb-b370-d53671c3f7f5.mp4',
    table: [0.0, 0.0658, 0.124, 0.1803, 0.2353, 0.2884, 0.3416, 0.3963, 0.4511, 0.505, 0.5597, 0.617, 0.6757, 0.7362, 0.804, 0.8829, 1.0],
  },
];

export const MINIMAP_PATH: MinimapWaypoint[] = [
  { pos: 1.3, x: 0.481, y: 0.93, heading: 0 },
  { pos: 2.0, x: 0.481, y: 0.87, heading: 0 },
  { pos: 2.5, x: 0.481, y: 0.8, heading: 0 },
  { pos: 3.0, x: 0.555, y: 0.735, heading: 0 },
  { pos: 3.35, x: 0.5, y: 0.7, heading: -50 },
  { pos: 3.7, x: 0.45, y: 0.62, heading: -90 },
  { pos: 4.0, x: 0.405, y: 0.6, heading: -90 },
  { pos: 4.5, x: 0.415, y: 0.5, heading: 0 },
  { pos: 5.0, x: 0.37, y: 0.455, heading: 35 },
  { pos: 5.5, x: 0.47, y: 0.385, heading: 75 },
  { pos: 6.0, x: 0.64, y: 0.365, heading: 0 },
];

export const ROOM_CHIPS = [
  { node: 2, label: 'الباب الرئيسي' },
  { node: 3, label: 'منصة العرض' },
  { node: 4, label: 'ركن النافذة' },
  { node: 5, label: 'غرفة العجين' },
  { node: 6, label: 'الأفران' },
];
