export const SITE = {
  name: "MARYMA",
  nameAr: "ماريمة",
  tagline: "أكبر تجمع لمتاجر الشنط في مصر",
  phone: "16789",
  whatsapp: "201000000000",
  email: "care@maryma.com",
  address: "كايرو فيستيفال سيتي – القاهرة الجديدة، مصر",
  instagram: "https://instagram.com",
  facebook: "https://facebook.com",
  tiktok: "https://tiktok.com",
};

export const CATEGORIES = [
  {
    slug: "women",
    name: "شنط نسائية",
    nameEn: "Women Bags",
    image: "/images/cat-women.jpg",
    tagline: "كلاسيكيات لا تخرج عن الموضة",
  },
  {
    slug: "shoulder",
    name: "شنط كتف",
    nameEn: "Shoulder Bags",
    image: "/images/cat-shoulder.jpg",
    tagline: "خفيفة وعملية لكل يوم",
  },
  {
    slug: "hand",
    name: "شنط يد",
    nameEn: "Handbags",
    image: "/images/cat-hand.jpg",
    tagline: "أناقة الشغل والخروجات",
  },
  {
    slug: "evening",
    name: "شنط سواريه",
    nameEn: "Evening Clutches",
    image: "/images/cat-evening.jpg",
    tagline: "لمعة ليلة العمر",
  },
  {
    slug: "casual",
    name: "شنط كاجوال",
    nameEn: "Casual",
    image: "/images/cat-casual.jpg",
    tagline: "ظهر وكروس للاستخدام اليومي",
  },
  {
    slug: "men",
    name: "شنط رجالية",
    nameEn: "Men",
    image: "/images/cat-men.jpg",
    tagline: "جلد طبيعي وتصميم رجولي",
  },
  {
    slug: "travel",
    name: "شنط سفر",
    nameEn: "Travel",
    image: "/images/cat-travel.jpg",
    tagline: "كابين وشيكات سفر",
  },
];

export const BRANDS = [
  {
    slug: "atelier-nour",
    name: "أتيليه نور",
    nameEn: "Atelier Nour",
    city: "القاهرة",
    since: 2014,
    rating: 4.9,
    bio: "ورشة جلد طبيعي في الزمالك، تشتهر بالألوان الجريئة والقصّات الهندسية.",
  },
  {
    slug: "sahara-leather",
    name: "صحارى ليذر",
    nameEn: "Sahara Leather",
    city: "الإسكندرية",
    since: 2009,
    rating: 4.8,
    bio: "جلد مدبوغ يدويًا وتصميمات عملية بحجم يناسب يومك بالكامل.",
  },
  {
    slug: "louly-bags",
    name: "لولي باجز",
    nameEn: "Louly Bags",
    city: "القاهرة",
    since: 2017,
    rating: 4.7,
    bio: "باجز ناعمة بألوان باستيل وتفاصيل حرير، مفضلة جداول العرائس.",
  },
  {
    slug: "bahya",
    name: "بهية",
    nameEn: "Bahya",
    city: "الجيزة",
    since: 2012,
    rating: 4.8,
    bio: "براند مصري يدمج النقشات الشرقية مع خطوط عصرية بسيطة.",
  },
  {
    slug: "nile-co",
    name: "نايل آند كو",
    nameEn: "Nile & Co",
    city: "القاهرة",
    since: 2019,
    rating: 4.6,
    bio: "تصميمات شبابية وإصدارات محدودة كل شهر.",
  },
  {
    slug: "amira-couture",
    name: "أميرة كوتور",
    nameEn: "Amira Couture",
    city: "القاهرة",
    since: 2008,
    rating: 4.9,
    bio: "أتيليه للسواريه والمناسبات، تطريز يدوي وكريستال سواروفسكي.",
  },
  {
    slug: "zaytoun",
    name: "زيتون",
    nameEn: "Zaytoun",
    city: "الإسكندرية",
    since: 2016,
    rating: 4.5,
    bio: "خامات مستدامة وألوان ترابية، حقائب خفيفة للاستخدام اليومي.",
  },
  {
    slug: "fustat",
    name: "فسطاط",
    nameEn: "Fustat",
    city: "القاهرة",
    since: 2011,
    rating: 4.7,
    bio: "شنط رجالية كلاسيكية بجلد إيطالي وخياطة مصرية.",
  },
  {
    slug: "cargo-cabin",
    name: "كارجو كابين",
    nameEn: "Cargo Cabin",
    city: "القاهرة",
    since: 2015,
    rating: 4.8,
    bio: "متخصص في شنط السفر والكابين بضمان خمس سنوات.",
  },
];

export const PRODUCTS = [
  {
    slug: "burgundy-baguette",
    name: "باجيت «بورجوندي» بالجلد المضلّع",
    brand: "atelier-nour",
    category: "women",
    price: 2450,
    oldPrice: 3100,
    image: "/images/p-burgundy.jpg",
    colors: [
      { name: "بورجوندي", hex: "#5c1f2b" },
      { name: "أسود", hex: "#1c1a1b" },
      { name: "بيج", hex: "#d9c3a9" },
    ],
    rating: 4.9,
    reviews: 128,
    stock: 7,
    badge: "الأكثر مبيعًا",
    desc: "باجيت بخطوط نظيفة وجلد مضلّع ناعم، حجم مثالي للخروجات والسهرات، مع سلسلة قابلة للفصل تتحول لشنطة كتف.",
    details: [
      "جلد بقري طبيعي مضلّع",
      "بطانة قطنية وجيب داخلي بسحاب",
      "سلسلة معدنية ذهبية قابلة للفصل",
      "المقاس: 26 × 15 × 8 سم",
    ],
    created: 20250912,
  },
  {
    slug: "noir-chain-baguette",
    name: "باجيت «نوار» بسلسلة معدنية",
    brand: "nile-co",
    category: "women",
    price: 2290,
    oldPrice: 2790,
    image: "/images/p-black-baguette.jpg",
    colors: [
      { name: "أسود", hex: "#131313" },
      { name: "رمادي", hex: "#6b6b6e" },
    ],
    rating: 4.8,
    reviews: 96,
    stock: 11,
    badge: "خصم 18%",
    desc: "باجيت أسود بجلد محبب وسلسلة معدنية، تصميم بسيط يليق بالشغل والخروجات، وسعة أحسن من حجمها.",
    details: [
      "جلد طبيعي محبب",
      "سلسلة معدنية قابلة للتعديل",
      "قفل مغناطيسي مخفي",
      "المقاس: 24 × 17 × 8 سم",
    ],
    created: 20251018,
  },
  {
    slug: "noir-quilted-chain",
    name: "كويرتد «نوار» بالسلسلة الذهبية",
    brand: "bahya",
    category: "women",
    price: 2750,
    oldPrice: null,
    image: "/images/cat-women.jpg",
    colors: [
      { name: "أسود", hex: "#101010" },
      { name: "بورجوندي", hex: "#5a1c27" },
      { name: "كافيه", hex: "#c0a084" },
    ],
    rating: 4.8,
    reviews: 187,
    stock: 9,
    badge: "جديد",
    desc: "كلاسيكية الكويرتد بسلسلة ذهبية وقفل مميز، تصميم يليق بكل إطلالة من الجينز للفستان.",
    details: [
      "جلد مضلّع بخطوط مخيطة يدويًا",
      "سلسلة ذهبية مزدوجة",
      "بطانة مخملية",
      "المقاس: 25 × 16 × 7 سم",
    ],
    created: 20251101,
  },
  {
    slug: "rose-silk-handle-bag",
    name: "حقيبة يد «روز» بشال حرير",
    brand: "louly-bags",
    category: "hand",
    price: 2150,
    oldPrice: 2650,
    image: "/images/cat-hand.jpg",
    colors: [
      { name: "وردي بودرة", hex: "#e7b9bd" },
      { name: "أوف وايت", hex: "#f1e6dc" },
    ],
    rating: 4.9,
    reviews: 214,
    stock: 5,
    badge: "الأكثر مبيعًا",
    desc: "أيقونة لولي باجز: حقيبة يد وردية بسكارف حرير مطبوع يدويًا وقفل ذهبي، تلفّيها بالشال وتخرجي.",
    details: [
      "جلد عالي الجودة بلمسة مطفي",
      "سكارف حرير مطبوع يدويًا (قابل للفصل)",
      "قفل ذهبي ومقبض علوي",
      "المقاس: 24 × 18 × 10 سم",
    ],
    created: 20251005,
  },
  {
    slug: "blanche-ivory-handle",
    name: "حقيبة يد «بلانش» أوف وايت",
    brand: "louly-bags",
    category: "hand",
    price: 2050,
    oldPrice: 2600,
    image: "/images/p-white-handle.jpg",
    colors: [
      { name: "أوف وايت", hex: "#f0e7da" },
      { name: "وردي بودرة", hex: "#e7b9bd" },
      { name: "أسود", hex: "#1a1a1a" },
    ],
    rating: 4.7,
    reviews: 89,
    stock: 13,
    badge: "لون جديد",
    desc: "نفس قصّة «روز» بلون الأوف وايت الهادي، مناسب للأفراح والمناسبات النهارية وسهل التنسيق مع أي لوك.",
    details: [
      "جلد عالي الجودة بلمسة مطفي",
      "شال حرير مطبوع قابل للفصل",
      "قفل ذهبي ومقبض علوي",
      "المقاس: 24 × 18 × 10 سم",
    ],
    created: 20251112,
  },
  {
    slug: "sahara-caramel-tote",
    name: "توت «صحارى» كراميل",
    brand: "sahara-leather",
    category: "hand",
    price: 2890,
    oldPrice: 3400,
    image: "/images/p-tote-tan.jpg",
    colors: [
      { name: "كراميل", hex: "#a8642f" },
      { name: "بني داكن", hex: "#4a2c1c" },
    ],
    rating: 4.8,
    reviews: 96,
    stock: 12,
    badge: "خصم 15%",
    desc: "توت واسع يشيل اللابتوب والأساسيات، جلد مدبوغ يدويًا بلون الكراميل الدافئ، ومقابض مريحة للكتف.",
    details: [
      "جلد طبيعي مدبوغ نباتيًا",
      "جيب داخلي للتابلت حتى 13 بوصة",
      "قاعدة معدنية تحمي الجلد",
      "المقاس: 34 × 28 × 12 سم",
    ],
    created: 20250820,
  },
  {
    slug: "graphite-tote",
    name: "توت «جرافيت» الواسع",
    brand: "zaytoun",
    category: "hand",
    price: 2490,
    oldPrice: 2990,
    image: "/images/p-black-tote.jpg",
    colors: [
      { name: "جرافيت", hex: "#3d3a3a" },
      { name: "كراميل", hex: "#a8642f" },
    ],
    rating: 4.6,
    reviews: 74,
    stock: 16,
    badge: "خصم 17%",
    desc: "توت جرافيت بسحاب علوي وحجم عملي جدًا للشغل والجامعة، خامة خفيفة تتحمل الاستخدام اليومي.",
    details: [
      "جلد صناعي عالي الكثافة",
      "سحاب علوي كامل",
      "جيوب داخلية منظمة",
      "المقاس: 35 × 29 × 12 سم",
    ],
    created: 20250628,
  },
  {
    slug: "carmen-leather-shoulder",
    name: "كتف «كارمن» جلد طبيعي",
    brand: "bahya",
    category: "shoulder",
    price: 1990,
    oldPrice: 2400,
    image: "/images/cat-shoulder.jpg",
    colors: [
      { name: "بني كراميل", hex: "#a4622c" },
      { name: "أسود", hex: "#161616" },
      { name: "زيتي", hex: "#4f5741" },
    ],
    rating: 4.7,
    reviews: 73,
    stock: 15,
    badge: null,
    desc: "شنطة كتف صغيرة بحزام رفيع، جلد طبيعي بيخفّ مع الوقت ويزيد جمالًا. تنفع من الصبح للمسا.",
    details: [
      "جلد طبيعي بقشرة ناعمة",
      "حزام كتف قابل للتعديل",
      "جيب داخلي بسحاب",
      "المقاس: 28 × 20 × 9 سم",
    ],
    created: 20250718,
  },
  {
    slug: "oliva-shoulder",
    name: "كتف «أوليفا» زيتي",
    brand: "zaytoun",
    category: "shoulder",
    price: 2150,
    oldPrice: 2600,
    image: "/images/p-olive-shoulder.jpg",
    colors: [
      { name: "زيتي", hex: "#59604a" },
      { name: "بني كراميل", hex: "#a4622c" },
      { name: "أسود", hex: "#161616" },
    ],
    rating: 4.8,
    reviews: 118,
    stock: 10,
    badge: "لون الموسم",
    desc: "الزيتي لون الموسم: كتف بجلد محبب وقفل نحاسي، تنسيق سهل مع البيج والأوف وايت.",
    details: [
      "جلد طبيعي محبب",
      "قفل معدني مطلي",
      "حزام كتف قابل للفصل",
      "المقاس: 27 × 19 × 9 سم",
    ],
    created: 20251022,
  },
  {
    slug: "noir-leather-shoulder",
    name: "كتف «نوار» جلد ناعم",
    brand: "atelier-nour",
    category: "shoulder",
    price: 2350,
    oldPrice: 2850,
    image: "/images/p-black-shoulder.jpg",
    colors: [
      { name: "أسود", hex: "#141414" },
      { name: "بني داكن", hex: "#4a2c1c" },
    ],
    rating: 4.9,
    reviews: 152,
    stock: 8,
    badge: null,
    desc: "كتف أسود بجلد ناعم وتقفيل يدوي، شكل كلاسيكي عمره طويل — من أكتر القطع اللي بتتكرر معانا.",
    details: [
      "جلد طبيعي بقشرة محببة",
      "حزام كتف قابل للتعديل",
      "بطانة قطنية وجيب داخلي",
      "المقاس: 26 × 18 × 8 سم",
    ],
    created: 20250930,
  },
  {
    slug: "cairo-night-clutch",
    name: "كلاتش «ليل القاهرة» كريستال",
    brand: "amira-couture",
    category: "evening",
    price: 1650,
    oldPrice: 2100,
    image: "/images/cat-evening.jpg",
    colors: [
      { name: "فضي", hex: "#cfd2d6" },
      { name: "ذهبي", hex: "#d3b174" },
    ],
    rating: 5,
    reviews: 64,
    stock: 4,
    badge: "إصدار محدود",
    desc: "كلاتش مرصّع بالكريستال قطعة قطعة، القفل مستوحى من نجمة معبد الكرنك، للإطلالات اللي مش بتتكرر.",
    details: [
      "كريستال مطرّز يدويًا",
      "قفل معدني مطلي ذهبي",
      "سلسلة داخلية قابلة للإخفاء",
      "المقاس: 22 × 12 × 5 سم",
    ],
    created: 20250925,
  },
  {
    slug: "nude-everyday-backpack",
    name: "ظهر «نود» اليومي",
    brand: "zaytoun",
    category: "casual",
    price: 1850,
    oldPrice: 2200,
    image: "/images/cat-casual.jpg",
    colors: [
      { name: "بيج نود", hex: "#e2cfb4" },
      { name: "أسود", hex: "#181818" },
    ],
    rating: 4.6,
    reviews: 142,
    stock: 22,
    badge: null,
    desc: "ظهر خفيف بشكل أنيق، يشيل اللابتوب والموبايل والشنطة الصغيرة، مع حزام ظهر مبطن لليوم الطويل.",
    details: [
      "خامة ناعمة مقاومة للماء",
      "جيب مبطن للتابلت حتى 14 بوصة",
      "حزام ظهر مبطن قابل للتعديل",
      "المقاس: 30 × 38 × 13 سم",
    ],
    created: 20250611,
  },
  {
    slug: "stone-daypack",
    name: "ظهر «ستون» جلد",
    brand: "louly-bags",
    category: "casual",
    price: 1750,
    oldPrice: 2150,
    image: "/images/p-black-backpack.jpg",
    colors: [
      { name: "رمادي حجري", hex: "#b9b2a6" },
      { name: "أسود", hex: "#181818" },
    ],
    rating: 4.5,
    reviews: 51,
    stock: 19,
    badge: null,
    desc: "ظهر بلون الحجر الهادي، جلد ناعم وسحاب أمامي سريع، مناسب للشغل والسفر القصير.",
    details: [
      "جلد صناعي ناعم",
      "جيب أمامي بسحاب",
      "بطانة قطنية",
      "المقاس: 29 × 36 × 12 سم",
    ],
    created: 20250805,
  },
  {
    slug: "denim-daypack",
    name: "ظهر «دينم» خفيف",
    brand: "nile-co",
    category: "casual",
    price: 1490,
    oldPrice: 1790,
    image: "/images/p-denim-backpack.jpg",
    colors: [
      { name: "أزرق فاتح", hex: "#a8c2d8" },
      { name: "أزرق غامق", hex: "#3d5573" },
    ],
    rating: 4.4,
    reviews: 39,
    stock: 25,
    badge: "جديد",
    desc: "ظهر أزرق فاتح خفيف جدًا، للأيام اللي محتاجة إيدين فاضية وستايل كاجوال.",
    details: [
      "خامة خفيفة مقاومة للماء",
      "جيوب جانبية للزجاجة",
      "حزام ظهر مبطن",
      "المقاس: 28 × 34 × 11 سم",
    ],
    created: 20251028,
  },
  {
    slug: "executive-leather-brief",
    name: "بريف «إكزكيوتيف» جلد",
    brand: "fustat",
    category: "men",
    price: 2650,
    oldPrice: 3200,
    image: "/images/cat-men.jpg",
    colors: [
      { name: "أسود", hex: "#141414" },
      { name: "بني", hex: "#4b3222" },
    ],
    rating: 4.8,
    reviews: 58,
    stock: 11,
    badge: "خصم 17%",
    desc: "بريف رجالي بجلد إيطالي وقفل ذهبي، مرتب للشغل والسفر مع جيب داخلي منظم للمستندات.",
    details: [
      "جلد إيطالي بقشرة محببة",
      "قفل ذهبي ويد علوية",
      "جيب لاب توب 15 بوصة",
      "المقاس: 38 × 28 × 10 سم",
    ],
    created: 20250412,
  },
  {
    slug: "voyager-cabin-20",
    name: "كابين «فوياجر» 20 بوصة",
    brand: "cargo-cabin",
    category: "travel",
    price: 3900,
    oldPrice: 4800,
    image: "/images/cat-travel.jpg",
    colors: [
      { name: "أسود", hex: "#1a1a1a" },
      { name: "رمادي", hex: "#8d8f93" },
      { name: "شامبانيا", hex: "#c9b49b" },
    ],
    rating: 4.9,
    reviews: 305,
    stock: 18,
    badge: "الأكثر مبيعًا",
    desc: "كابين بمقاس مسموح على الطيران، هيكل بوليكربونات مرن و٤ عجلات ٣٦٠ درجة وقفل TSA.",
    details: [
      "بوليكربونات مقاوم للصدمات",
      "عجلات مزدوجة صامتة 360°",
      "قفل TSA معتمد",
      "الوزن 2.9 كجم – الضمان 5 سنوات",
    ],
    created: 20250310,
  },
  {
    slug: "champagne-cabin",
    name: "كابين «فوياجر» شامبانيا",
    brand: "cargo-cabin",
    category: "travel",
    price: 4100,
    oldPrice: 4900,
    image: "/images/p-champagne-cabin.jpg",
    colors: [
      { name: "شامبانيا", hex: "#c9b49b" },
      { name: "أسود", hex: "#1a1a1a" },
    ],
    rating: 4.7,
    reviews: 86,
    stock: 9,
    badge: "لون جديد",
    desc: "نفس مواصفات «فوياجر» بلون الشامبانيا الفاتح — أسهل في التمييز على سير المطار.",
    details: [
      "بوليكربونات مقاوم للصدمات",
      "عجلات مزدوجة صامتة 360°",
      "قفل TSA معتمد",
      "الوزن 2.9 كجم – الضمان 5 سنوات",
    ],
    created: 20251105,
  },
];

export const GOVERNORATES = [
  { name: "القاهرة", fee: 50 },
  { name: "الجيزة", fee: 50 },
  { name: "الإسكندرية", fee: 60 },
  { name: "القليوبية", fee: 60 },
  { name: "الدقهلية", fee: 65 },
  { name: "الشرقية", fee: 65 },
  { name: "المنوفية", fee: 65 },
  { name: "الغربية", fee: 65 },
  { name: "البحيرة", fee: 70 },
  { name: "دمياط", fee: 70 },
  { name: "بورسعيد", fee: 70 },
  { name: "الإسماعيلية", fee: 70 },
  { name: "السويس", fee: 70 },
  { name: "كفر الشيخ", fee: 70 },
  { name: "الفيوم", fee: 75 },
  { name: "بني سويف", fee: 75 },
  { name: "المنيا", fee: 75 },
  { name: "أسيوط", fee: 80 },
  { name: "سوهاج", fee: 80 },
  { name: "قنا", fee: 85 },
  { name: "الأقصر", fee: 85 },
  { name: "أسوان", fee: 90 },
  { name: "البحر الأحمر", fee: 90 },
  { name: "مطروح", fee: 90 },
  { name: "شمال سيناء", fee: 95 },
  { name: "جنوب سيناء", fee: 95 },
  { name: "الوادي الجديد", fee: 95 },
];

export const FREE_SHIPPING_THRESHOLD = 1500;

export const STORES = [
  {
    brand: "louly-bags",
    mall: "سيتي ستارز",
    city: "القاهرة",
    floor: "المرحلة الثانية – الدور الأول",
    hours: "١١ ص – ١١ م",
    phone: "٠١٠٠ ١٢٣ ٤٥٦٧",
  },
  {
    brand: "atelier-nour",
    mall: "مول مصر",
    city: "الجيزة",
    floor: "الدور الأرضي – بوابة ٣",
    hours: "١٢ م – ١٢ ص",
    phone: "٠١٠٠ ٢٣٤ ٥٦٧٨",
  },
  {
    brand: "sahara-leather",
    mall: "سان ستيفانو",
    city: "الإسكندرية",
    floor: "المول التجاري – الدور الأول",
    hours: "١٠ ص – ١١ م",
    phone: "٠١٠٠ ٣٤٥ ٦٧٨٩",
  },
  {
    brand: "cargo-cabin",
    mall: "كايرو فيستيفال سيتي",
    city: "القاهرة",
    floor: "الدور الثاني – جوار السينما",
    hours: "١١ ص – ١٢ ص",
    phone: "٠١٠٠ ٤٥٦ ٧٨٩٠",
  },
  {
    brand: "amira-couture",
    mall: "مول العرب",
    city: "الجيزة",
    floor: "الدور الأول – الأتيليه",
    hours: "١٢ م – ١٠ م",
    phone: "٠١٠٠ ٥٦٧ ٨٩٠١",
  },
  {
    brand: "zaytoun",
    mall: "جولدن سكوير",
    city: "القاهرة",
    floor: "الدور الأرضي",
    hours: "١١ ص – ١١ م",
    phone: "٠١٠٠ ٦٧٨ ٩٠١٢",
  },
  {
    brand: "fustat",
    mall: "ذا بالمز",
    city: "القاهرة",
    floor: "الدور الأول",
    hours: "١٢ م – ١٢ ص",
    phone: "٠١٠٠ ٧٨٩ ٠١٢٣",
  },
  {
    brand: "bahya",
    mall: "مول ٣٠٦",
    city: "الإسكندرية",
    floor: "الدور الثاني",
    hours: "١١ ص – ١١ م",
    phone: "٠١٠٠ ٨٩٠ ١٢٣٤",
  },
];

export const FAQ = [
  {
    q: "الشحن بيوصل في كام يوم؟",
    a: "القاهرة والجيزة من يوم إلى يومين عمل، وباقي المحافظات من يومين إلى ٤ أيام عمل. الشحن مجاني للطلبات فوق ١٥٠٠ ج.م.",
  },
  {
    q: "أقدر أستبدل أو أرجّع؟",
    a: "أيوه، عندك ١٤ يوم من تاريخ الاستلام للاستبدال أو الاسترجاع بشرط إن الشنطة بحالتها وبالكارتونة والفاتورة.",
  },
  {
    q: "الدفع عند الاستلام متاح؟",
    a: "متاح في كل المحافظات، وفيه كمان دفع بالفيزا والمحفظة الإلكترونية.",
  },
  {
    q: "الشغل أصلي؟",
    a: "كل المتاجر على ماريمة متاجر موثقة، وكل شنطة بتيجي بشهادة أصالة وكارت ضمان من البراند.",
  },
  {
    q: "أتابع طلبي إزاي؟",
    a: "من صفحة «تتبع الطلب» اكتب رقم الطلب اللي وصلك في رسالة التأكيد وهتشوف حالة الشحنة بالتفصيل.",
  },
];

/* ---------------- helpers ---------------- */

export const getCategory = (slug) => CATEGORIES.find((c) => c.slug === slug);
export const getBrand = (slug) => BRANDS.find((b) => b.slug === slug);
export const getProduct = (slug) => PRODUCTS.find((p) => p.slug === slug);

export const productsByCategory = (slug) =>
  PRODUCTS.filter((p) => p.category === slug);

export const productsByBrand = (slug) =>
  PRODUCTS.filter((p) => p.brand === slug);

export const categoryCount = (slug) =>
  PRODUCTS.filter((p) => p.category === slug).length;

export const BRAND_COLORS = [
  "#8d5b6b", "#a97c50", "#6f7a63", "#7b6a9a",
  "#b06c7f", "#8a6f52", "#5e7d8c", "#9c6b4f", "#6c5b7b",
];

export function brandColor(slug) {
  const i = BRANDS.findIndex((b) => b.slug === slug);
  return BRAND_COLORS[(i < 0 ? 0 : i) % BRAND_COLORS.length];
}

/** same palette, computed against any brand list (admin-editable catalog) */
export function brandColorIn(brands, slug) {
  const i = brands.findIndex((b) => b.slug === slug);
  return BRAND_COLORS[(i < 0 ? 0 : i) % BRAND_COLORS.length];
}

export const newArrivals = () =>
  [...PRODUCTS].sort((a, b) => b.created - a.created).slice(0, 8);

export const bestSellers = () =>
  [...PRODUCTS].sort((a, b) => b.reviews - a.reviews).slice(0, 8);

export const onSale = () => PRODUCTS.filter((p) => p.oldPrice);

export function relatedProducts(product, limit = 4) {
  const same = PRODUCTS.filter(
    (p) => p.slug !== product.slug && p.category === product.category
  );
  const others = PRODUCTS.filter(
    (p) => p.slug !== product.slug && p.category !== product.category
  );
  return [...same, ...others].slice(0, limit);
}

export function searchProducts(query) {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return [];
  return PRODUCTS.filter((p) => {
    const brand = getBrand(p.brand);
    const cat = getCategory(p.category);
    return (
      p.name.toLowerCase().includes(q) ||
      (brand && (brand.name.includes(q) || brand.nameEn.toLowerCase().includes(q))) ||
      (cat && cat.name.includes(q)) ||
      p.desc.includes(q)
    );
  });
}

export const ALL_COLORS = [
  { name: "أسود", hex: "#141414" },
  { name: "بيج", hex: "#d9c3a9" },
  { name: "وردي", hex: "#e5b6bb" },
  { name: "بني", hex: "#8a5a34" },
  { name: "أحمر", hex: "#8c1c25" },
  { name: "ذهبي", hex: "#c9a86a" },
  { name: "فضي", hex: "#c3c6cb" },
  { name: "زيتي", hex: "#59604a" },
];
