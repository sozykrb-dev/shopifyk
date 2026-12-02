# ماريمة MARYMA — مول الشنط أونلاين (مصر)

متجر إلكتروني كامل (Shopify-style storefront) لـ **ماريمة** — أكبر تجمع لمتاجر
الشنط النسائية في مصر. الموقع عربي بالكامل، اتجاه RTL، ومبني على **Next.js 15**
(App Router) بدون أي خدمات خارجية — البيانات محلية في `lib/data.js` والسلة
والمفضلة والطلبات محفوظة في المتصفح (localStorage).

> الواجهة مبنية بتحاكي الصورة المرجعية بالحرف: شريط الإعلانات، الهيدر الداكن،
> اللوجو بخط Serif، الهيرو مع صورة القاهرة، شريط الثقة، وصف الفئات السبعة.

---

## التشغيل

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # نسخة الإنتاج
npm start        # تشغيل نسخة الإنتاج
```

---

## الاختبارات ✅

المشروع فيه سويت اختبارات كاملة شغالة (98 اختبار وحدة + 15 اختبار E2E في متصفح حقيقي):

```bash
npm test            # اختبارات الوحدة والمكوّنات (Vitest + jsdom) — ثوانٍ
npm run test:watch  # نفس الاختبارات مع إعادة التشغيل التلقائي
npm run test:coverage
npm run test:e2e    # بناء + تشغيل المتجر + متصفح Chromium حقيقي
npm run test:all    # الاتنين ورا بعض (ده اللي بيتشغّل قبل النشر)
```

| الأمر | بيعمل إيه |
| --- | --- |
| `npm test` | 98 اختبار: المنطق، الكتالوج، قاعدة البيانات، المكوّنات، السلة، الدفع |
| `npm run test:coverage` | نفس الحاجة + تقرير تغطية في `coverage/` (HTML) |
| `npm run test:e2e` | 15 رحلة حقيقية في Chromium (متجر + لوحة تحكم) على build production |
| `npm run test:all` | الوحدة ثم الـ E2E — الأمر الوحيد اللي محتاج يعدّي 100% |

**تغطية الاختبارات (Vitest):** 97.7% من الأسطر، و`lib/` بالكامل 100%؛
المكوّنات الأساسية (Header, Footer, ProductCard, ProductDetail, CartDrawer,
SearchModal, Listing, HomeTabs, ShopProvider) كلها فوق 85%.

### الاختبارات بتغطي إيه

- **`tests/unit/utils.test.js`** — تحويل العملات (EGP/SAR/AED/USD)، تنسيق الأسعار،
  نسبة الخصم، الأرقام العربية، الـ slug.
- **`tests/unit/data.test.js`** — سلامة الكتالوج: slugs مفيش تكرار، كل منتج له
  فئة وماركة موجودة، كل صورة موجودة فعليًا على الديسك، السعر أقل من السعر القديم،
  كل فئة فيها منتجات، المحافظات وأسعار الشحن، الفلاتر والبحث والترتيب.
- **`tests/unit/shop-provider.test.jsx`** — السلة (إضافة/دمج نفس اللون/حد 10 قطع/
  حذف)، الشحن المجاني فوق 1500 ج.م، مصاريف المحافظات، المفضلة، العملة،
  إتمام الطلب (رقم `MRY-XXXXXX` + خصم + تصفير السلة) والحفظ في localStorage.
- **`tests/unit/components.test.jsx`** — كروت المنتجات (السعر/التقييم/القدرة على
  الإضافة)، فلاتر وترتيب صفحة الفئة، درج السلة، شريط التنبيهات، كروت الفئات.
- **`tests/unit/shop-ui.test.jsx`** — الهيدر (الشريط العلوي، اللينكات السبعة،
  تبديل العملة، عدّادات السلة/المفضلة، قائمة الموبايل)، نافذة البحث والـ Escape،
  صفحة المنتج (اللون/الكمية/المفضلة/التفاصيل)، النشرة البريدية، الأسئلة الشائعة.
- **`tests/unit/layout.test.jsx`** — الفوتر (كل الأقسام والتواصل والسوشيال)،
  تابات "الأكثر مبيعًا / وصل حديثًا / العروض"، و JSON-LD.

### E2E (`tests/e2e/run.mjs`)

بيشتغل Chromium حقيقي (عبر `@sparticuz/chromium` + `puppeteer-core`)، ويبني
المتجر في `.next-e2e` ويشغّله على بورت `4321` — يعني **مش بيلمس** سيرفر
`npm run dev` بتاعك. كل سيناريو في context منفصل عشان الـ localStorage
ميتسرّبش بينهم، والسويت بيستخدم قاعدة بيانات مستقلة (`data/db.e2e.json`) عشان
ميلامسش بياناتك الحقيقية في `data/db.json`. السيناريوهات:

1. الرئيسية: العنوان، 7 لينكات ناف، 5 عناصر ثقة، 7 كروت فئات، المنتجات.
2. كل الراوتس العامة بترد 200، والراوت المجهول 404 (+ sitemap وrobots).
3. إضافة شنطة للسلة من الكارت → الدرج يفتح والعدّاد يبقى 1.
4. زيادة الكمية لـ 2 وحذف السطر → حالة السلة الفاضية.
5. البحث "سواريه" → نتائج → صفحة المنتج.
6. صفحة المنتج: إضافة للسلة، ولون تاني = سطر تاني.
7. كوبون `MARYMA20` → الخصم يظهر → إتمام الطلب → رقم طلب → تتبعه في `/track`.
8. تبديل العملة لـ USD → الأسعار تبدأ بـ `$`.
9. المفضلة → المنتج موجود في `/wishlist`.
10. موبايل 390px: القائمة تفتح بدون أي سكرول أفقي.
11. صفحة 404 بتصميم المتجر.
12. لوحة التحكم محمية: الدخول الغلط بيترفض والـ API بيرد 401.
13. إضافة منتج من اللوحة → صفحته بتفتح في المتجر → حذفه → الصفحة بترجع 404.
14. طلب جديد من الـ checkout بيوصل للوحة وبنتغيّر حالته («تم الشحن»).
15. تعديل الإعدادات (مصاريف الشحن) بيتحفظ في قاعدة البيانات.

**متغيرات البيئة الاختيارية:**

```bash
BASE_URL=http://localhost:3000 npm run test:e2e   # اختبر سيرفر شغال بدل ما تبني
E2E_PORT=5000 npm run test:e2e                    # بورت تاني
E2E_DEV=1 npm run test:e2e                        # dev بدل production build
E2E_HEADFUL=1 npm run test:e2e                    # شوف المتصفح بعينك
CHROME_PATH=/usr/bin/google-chrome npm run test:e2e     # استخدم كروم النظام
CHROMIUM_LIBS=/path/to/libs npm run test:e2e            # لو ناقص مكتبات على لينكس
```

> ملاحظة: `@sparticuz/chromium` بيجيب نسخة Chromium جاهزة للسيرفرات/Linux،
> فمش محتاج تنزّل Chrome بنفسك. على ماك/ويندوز ممكن تستخدم `CHROME_PATH`.
> على لينكس لو ظهر خطأ `libnss3 / libnspr4 not found`، نزّل مكتبات Chromium
> (`sudo apt-get install -y libnss3 libnspr4 libatk1.0-0 libatk-bridge2.0-0
> libcups2 libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3
> libxrandr2 libgbm1 libpango-1.0-0 libcairo2 libasound2`) أو وجّه السويت
> لمجلد فيه المكتبات عبر `CHROMIUM_LIBS` — السويت بيطبع نفس الرسالة دي لو
> حصلت المشكلة.

---

## اللي جوه المتجر

| الصفحة | الرابط | الوظيفة |
| --- | --- | --- |
| الرئيسية | `/` | هيرو + شريط ثقة + الفئات + الأكثر مبيعًا/وصل حديثًا/عروض (تابات) + براندات + فروع + نشرة بريدية |
| الفئات | `/category/[slug]` | 7 فئات: نسائية، كتف، يد، سواريه، كاجوال، رجالية، سفر |
| المنتج | `/product/[slug]` | معرض صور، ألوان، كمية، إضافة للسلة، تفاصيل، تقييمات، منتجات مشابهة |
| المتاجر | `/brands` و `/brand/[slug]` | 9 متاجر موثقة + منتجات كل متجر |
| البحث | `/search?q=` | بحث فوري في النافذة العلوية + صفحة نتائج بفلاتر |
| العروض | `/offers` | كل المنتجات المخفضة + أكواد الخصم |
| السلة | `/cart` + درج جانبي | تعديل كميات، حذف، شحن مجاني فوق 1500 ج.م |
| إتمام الطلب | `/checkout` | فورم تحقق، 27 محافظة بأسعار شحن، 3 طرق دفع، كوبونات، رقم طلب |
| تتبع الطلب | `/track` | بحث برقم الطلب + تايم لاين للحالة |
| لوحة التحكم | `/admin` | إدارة المنتجات والمتاجر والفئات والطلبات والإعدادات |
| المفضلة | `/wishlist` | محفوظة في المتصفح |
| الفروع | `/stores` | 8 فروع بالمواعيد والعناوين |
| المساعدة | `/help` | أسئلة شائعة + سياسات الشحن والاستبدال والخصوصية |
| عن ماريمة | `/about` | القصة والأرقام |

### مميزات متجر حقيقية

- **سلة كاملة**: إضافة/تعديل/حذف، حساب شحن مجاني، الإجمالي بالجنيه.
- **مفضلة** بنقرة قلب على أي منتج.
- **تبديل العملة**: EGP / SAR / AED / USD في الهيدر (تحويل تلقائي لكل الأسعار).
- **كوبونات شغالة**: `MARYMA20` (خصم 20%) و `WELCOME10` (خصم 10%).
- **حفظ الطلبات**: رقم طلب `MRY-XXXXXX` وتتبعه من صفحة تتبع الطلب.
- **فلاتر**: بالماركة، اللون، السعر + ترتيب (الأحدث/الأرخص/الأغلى/الأعلى تقييمًا).
- **Responsive** كامل: موبايل، تابلت، ديسكتوب.
- **SEO**: metadata لكل صفحة، Open Graph، `sitemap.xml`، `robots.txt`،
  JSON-LD للمنتجات والمتجر، و PWA manifest.
- **خطوط محلية** (Cairo + Tajawal + Playfair Display) — مفيش اعتماد على CDN.

---

## لوحة التحكم `/admin` 🔐

صفحة إدارة كاملة عشان تديري المتجر من غير ما تلمسي كود:

| القسم | بتعملي إيه |
| --- | --- |
| لوحة التحكم | مبيعات، طلبات محتاجة تجهيز، عدد المنتجات/المتاجر، مخزون قليل، آخر الطلبات |
| المنتجات | إضافة / تعديل / حذف، رفع صورة من الجهاز، ألوان، مقاسات وتفاصيل، إخفاء منتج من غير حذفه |
| الطلبات | كل طلب جاي من المتجر، تفاصيل العميل والعنوان، تغيير الحالة (قيد التجهيز / تم الشحن / تم التوصيل / ملغي) |
| المتاجر | إضافة ماركة جديدة، المدينة، سنة التأسيس، نبذة |
| الفئات | إضافة فئة جديدة باسمها وصورتها وجملتها اللي بتظهر في الرئيسية |
| الإعدادات | حد الشحن المجاني، مصاريف الشحن، كوبونات الخصم، رسايل الشريط العلوي |

![لوحة التحكم](docs/admin-dashboard.png)

**الدخول:** `/admin` → كلمة السر الافتراضية `maryma2026`
(غيّريها بمتغير البيئة `ADMIN_PASSWORD`، وقوّي التوقيع بـ `ADMIN_SECRET`).

```bash
ADMIN_PASSWORD=كلمة-سر-قوية ADMIN_SECRET=نص-عشوائي-طويل npm run dev
```

### البيانات بتتخزن فين؟ (Supabase)

التخزين بقى على **Supabase** (Postgres + Storage) عن طريق `lib/persistence.js`:

| المتغير | القيمة |
| --- | --- |
| `SUPABASE_URL` | `https://ncgqpueashnqmljhchym.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | مفتاح `service_role` من Supabase → Settings → API |
| `SUPABASE_BUCKET` | `maryma` (اختياري) |

أول ما المتغيرين دول يتحطّوا، المتجر بيقرأ ويكتب من الجداول دي بدل أي ملف:

- `maryma_products` · `maryma_brands` · `maryma_categories` · `maryma_orders` · `maryma_settings`
- كل صف فيه الأعمدة المفيدة للفلترة (`price`, `stock`, `status`, `brand_slug`…) + عمود
  `data` (jsonb) فيه الكائن كامل زي ما الواجهة بتستخدمه.
- الصور المرفوعة من اللوحة بتتحفظ في bucket عمومي اسمه `maryma` وترجع URL كامل.
- الجداول **RLS مقفولة**: مفيش policies لـ anon، والـ الوصول كله من السيرفر بالمفتاح
  السري — المتصفح عمره ما بيكلم الجداول دي.
- أول تشغيل على مشروع فاضي بيعمل seed تلقائي من `lib/data.js` (منتجات + ماركات +
  فئات + إعدادات). الجداول موجودة في `supabase/schema.sql` لو حبيت تعيد إنشاءها.
- **من غير** المتغيرين (زي التشغيل المحلي هنا) بيرجع لملف `data/db.json` —
  نفس السلوك القديم، وكل الاختبارات شغالة على الملف ده (`tests/setup.js` و
  `tests/e2e/run.mjs` بيقفلوا Supabase عشان مايلمسوش البيانات الحقيقية).
- اللوحة بتقولك فوق على الشمال أنت متصل بأنهي backend: «متصل بـ Supabase» أو
  «التخزين: ملف محلي».

```bash
npm run db:check
# ✓ maryma_products: 17 صف … ✓ storage bucket "maryma"
```

### النشر على Vercel

1. ضيف المتغيرات `SUPABASE_URL` و`SUPABASE_SERVICE_ROLE_KEY` (و`SUPABASE_BUCKET`
   اختياري) في Environment Variables للإنتاج والمعاينة.
2. أول ريكوست بيعمل seed تلقائي للكتالوج من `lib/data.js`.
3. افتحي `/admin` وضيفي منتج — هيتكتب في `maryma_products` على طول، والصورة في
   bucket `maryma`، وتأكدي من كده بـ `npm run db:check` أو من Supabase Table Editor.

### واجهات الـ API

| الراوت | الوظيفة |
| --- | --- |
| `POST /api/admin/session` | تسجيل الدخول (كوكي `httpOnly` موقّع، ١٢ ساعة) |
| `GET /api/admin/data` | كل بيانات اللوحة في ريكوست واحد |
| `POST/PATCH/DELETE /api/admin/products[/slug]` | إدارة المنتجات |
| `POST/PATCH/DELETE /api/admin/brands[/slug]` | إدارة المتاجر |
| `POST/PATCH/DELETE /api/admin/categories[/slug]` | إدارة الفئات |
| `PATCH /api/admin/orders/[number]` | تغيير حالة الطلب |
| `PATCH /api/admin/settings` | الشحن والكوبونات والشريط |
| `POST /api/admin/upload` | رفع صورة (base64 → Supabase Storage أو `public/uploads`) |
| `POST /api/orders` · `GET /api/orders/[number]` | إنشاء طلب من المتجر وتتبعه |

كل راوتس `/api/admin/*` محمية بالكوكي (401 لو مش مسجّلة)، و`/admin` مش في
الـ sitemap و`robots` بيمنعه، و`metadata` بتاعتها `noindex`.

---

## هيكل المشروع

```
app/
  layout.js          # RTL + الخطوط + الهيدر/الفوتر/السلة/البحث
  globals.css        # نظام التصميم (ألوان، هيدر، هيرو، كروت، فوتر…)
  pages.css          # صفحات المنتج/الفئة/السلة/الدفع/المساعدة…
  page.js            # الرئيسية
  product/[slug]     # صفحة المنتج (SSG)
  category/[slug]    # صفحة الفئة (SSG)
  brand/[slug]       # صفحة المتجر (SSG)
  brands, offers, cart, checkout, wishlist, track, help, about, stores
  sitemap.js robots.js manifest.js icon.svg
components/          # Header, Footer, CartDrawer, SearchModal, ProductCard, …
lib/
  data.js            # المنتجات، الفئات، المتاجر، المحافظات، الأسئلة الشائعة
  utils.js           # تحويل العملات وتنسيق الأسعار
public/images/       # صور الهيرو والفئات والمنتجات
scripts/make-variants.py  # سكربت بيولّد ألوان تانية لنفس المنتج (Colorways)
admin/                 # لوحة التحكم (خارج واجهة المتجر)
  page.js              # /admin — login + tabs
components/admin/      # Dashboard, ProductsPanel, OrdersPanel, Brands, Categories, Settings
api/
  admin/               # session, data, products, brands, categories, orders, settings, upload
  orders/              # إنشاء طلب + تتبع رقم الطلب
lib/
  persistence.js       # Supabase (Postgres + Storage) أو ملف JSON محلي
  store.js             # قراءة/كتابة الكتالوج والطلبات + التحقق
supabase/schema.sql    # جداول Supabase + bucket الصور
  admin-auth.js        # جلسة الأدمن (HMAC + cookie)
tests/
  setup.js           # إعداد jsdom (localStorage, matchMedia, IntersectionObserver)
  unit/              # اختبارات Vitest (utils, data, provider, components, UI)
  e2e/run.mjs        # سيناريوهات Chromium حقيقية على نسخة production
vitest.config.mjs    # إعداد Vitest (jsdom + دعم JSX داخل ملفات .js)
```

### تعديل المحتوى

- منتج جديد: أضيف أوبجكت في `PRODUCTS` داخل `lib/data.js` (والصورة في
  `public/images/`). الصفحة بتتولّد أوتوماتيك.
- ماركة/متجر جديد: `BRANDS` + لو حبيت صورة للبراند.
- أسعار الشحن: `GOVERNORATES`، وحد الشحن المجاني: `FREE_SHIPPING_THRESHOLD`.
- ألوان الهوية: متغيرات CSS في أول `app/globals.css`.

---

## ملاحظات

- الدفع ده **محاكاة** (Mock): مفيش بوابة دفع حقيقية متوصلة. لو هتركّب دفع حقيقي
  (Paymob / Fawry / Stripe) هتحتاج تربط API في صفحة `/checkout`.
- الطلبات بتتحفظ في قاعدة البيانات (Supabase في الإنتاج، `data/db.json` محليًا)
  وبتظهر في لوحة التحكم، وكمان نسخة في `localStorage` عشان تتبع الطلب يشتغل
  حتى لو النت قطع.
- الصور مولّدة بالذكاء الاصطناعي (ونسخ الألوان متولّدة من نفس الصور) وبتاعة
  الديمو — استبدلها بصور المنتجات الحقيقية قبل الإطلاق.
