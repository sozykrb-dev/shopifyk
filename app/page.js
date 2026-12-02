import Link from "next/link";
import CategoryCard from "@/components/CategoryCard";
import HomeTabs from "@/components/HomeTabs";
import Newsletter from "@/components/Newsletter";
import { getCatalog } from "@/lib/store";
import { brandColorIn } from "@/lib/data";
import JsonLd from "@/components/JsonLd";
import {
  ArrowLeft,
  ShieldIcon,
  RefreshIcon,
  CardIcon,
  TruckIcon,
  StarIcon,
} from "@/components/Icons";

export const metadata = {
  title: "ماريمة MARYMA | أكبر تجمع لمتاجر الشنط في مصر",
};

const TRUST = [
  { icon: <ShieldIcon size={22} />, label: "متاجر موثقة ومضمونة" },
  { icon: <RefreshIcon size={22} />, label: "استبدال واسترجاع خلال ١٤ يوم" },
  { icon: <CardIcon size={22} />, label: "دفع عند الاستلام" },
  { icon: <TruckIcon size={22} />, label: "شحن سريع لكل مصر" },
  { icon: <StarIcon size={20} />, label: "٥٠٠+ ماركة موثوقة ومميزة" },
];

const FEATURES = [
  {
    icon: <TruckIcon size={21} />,
    title: "شحن سريع",
    text: "توصيل من يوم إلى يومين في القاهرة والجيزة، ومجاني فوق ١٥٠٠ ج.م.",
  },
  {
    icon: <CardIcon size={21} />,
    title: "دفع مرن",
    text: "دفع عند الاستلام، فيزا، ماستركارد، ميزة أو محفظة إلكترونية.",
  },
  {
    icon: <RefreshIcon size={21} />,
    title: "استبدال سهل",
    text: "١٤ يوم للاستبدال أو الاسترجاع من تاريخ الاستلام بدون تعقيد.",
  },
  {
    icon: <ShieldIcon size={21} />,
    title: "أصالة مضمونة",
    text: "كل شنطة بشهادة أصالة وكارت ضمان من المتجر البايع.",
  },
];

export default async function HomePage() {
  const { products, brands, categories, stores } = await getCatalog();
  const brandColor = (slug) => brandColorIn(brands, slug);
  const homeCategories = categories.filter((c) => c.home !== false);

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    name: "ماريمة MARYMA",
    url: "https://maryma.shop",
    description:
      "أكبر تجمع لمتاجر الشنط في مصر — كل الماركات وكل الستايلات في مكان واحد.",
    logo: "https://maryma.shop/icon.svg",
    areaServed: "EG",
    currenciesAccepted: "EGP",
    paymentAccepted: "Cash, Credit Card, Debit Card",
    telephone: "+201000000000",
    sameAs: ["https://instagram.com", "https://facebook.com"],
  };

  return (
    <>
      <JsonLd data={orgSchema} />
      <section className="hero">
        <div className="hero-media">
          <img src="/images/hero.jpg" alt="ماريمة — شنط مصر" fetchPriority="high" />
        </div>

        <div className="container hero-inner">
          <div className="hero-copy">
            <h1 className="hero-title">
              أكبر تجمع لمتاجر{" "}
              <span>الشنط في مصر</span>
            </h1>
            <p className="hero-sub">كل الماركات .. كل الستايلات .. في مكان واحد</p>
            <div className="hero-cta-wrap">
              <Link href="/category/women" className="hero-cta">
                <ArrowLeft size={19} />
                تسوق الآن
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="container trust-wrap">
        <div className="trust-bar">
          {TRUST.map((t) => (
            <div className="trust-item" key={t.label}>
              {t.icon}
              <span>{t.label}</span>
            </div>
          ))}
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <span className="line right" />
            <h2>تسوق حسب الفئة</h2>
            <span className="line" />
          </div>

          <div className="cat-grid">
            {homeCategories.map((c) => (
              <CategoryCard key={c.slug} category={c} />
            ))}
          </div>
        </div>
      </section>

      <HomeTabs />

      <section className="section tight">
        <div className="container">
          <div className="offer-banner">
            <div>
              <div className="offer-eyebrow">عرض الأسبوع · LIMITED</div>
              <h2 className="offer-title">خصم ٢٠٪ على شنط السواريه والمناسبات</h2>
              <p className="offer-text">
                من أتيليه «أميرة كوتور» و«لولي باجز» — كريستال، ساتان، وتفاصيل
                يدوية. العرض ساري على كل قطع السواريه حتى نهاية الشهر.
              </p>
              <div className="offer-actions">
                <Link href="/offers" className="btn btn-primary btn-lg">
                  اشتري العرض
                  <ArrowLeft size={18} />
                </Link>
                <span className="offer-code">MARYMA20</span>
              </div>
            </div>
            <div className="offer-media">
              <img src="/images/cat-evening.jpg" alt="شنط سواريه" loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              marginBottom: 26,
              flexWrap: "wrap",
            }}
          >
            <div>
              <h2 style={{ fontSize: "clamp(22px,2.4vw,30px)", color: "#fff" }}>
                متاجر موثقة على ماريمة
              </h2>
              <p style={{ color: "var(--muted)", fontSize: 13.5, marginTop: 4 }}>
                {brands.length} متجر مختار بعناية — جودة مضمونة وأسعار واضحة
              </p>
            </div>
            <Link
              href="/brands"
              className="section-link"
              style={{ marginInlineStart: "auto" }}
            >
              جميع المتاجر
              <ArrowLeft size={15} />
            </Link>
          </div>

          <div className="brand-grid">
            {brands.map((b) => (
              <Link key={b.slug} href={`/brand/${b.slug}`} className="brand-card">
                <span
                  className="brand-mono"
                  style={{ background: brandColor(b.slug) }}
                >
                  {b.name.replace(/^ال/, "").charAt(0)}
                </span>
                <div style={{ minWidth: 0 }}>
                  <div className="brand-name">{b.name}</div>
                  <div className="brand-meta">
                    <StarIcon size={11} filled />
                    {b.rating} · {b.city}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section tight">
        <div className="container">
          <div className="feature-grid">
            {FEATURES.map((f) => (
              <div className="feature" key={f.title}>
                <span className="feature-icon">{f.icon}</span>
                <div>
                  <h4>{f.title}</h4>
                  <p>{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section tight">
        <div className="container">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              marginBottom: 22,
              flexWrap: "wrap",
            }}
          >
            <h2 style={{ fontSize: "clamp(22px,2.4vw,30px)", color: "#fff" }}>
              فين تلاقي المتاجر؟
            </h2>
            <Link
              href="/stores"
              className="section-link"
              style={{ marginInlineStart: "auto" }}
            >
              كل الفروع ({stores.length})
              <ArrowLeft size={15} />
            </Link>
          </div>
          <div className="brand-grid" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
            {stores.slice(0, 4).map((s) => {
              const brand = brands.find((b) => b.slug === s.brand);
              return (
                <Link key={s.brand} href={`/brand/${s.brand}`} className="brand-card">
                  <span
                    className="brand-mono"
                    style={{ background: brandColor(s.brand) }}
                  >
                    {brand?.name.replace(/^ال/, "").charAt(0)}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div className="brand-name">{s.mall}</div>
                    <div className="brand-meta">
                      {s.city} · {brand?.name}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <Newsletter />

      <section className="section tight">
        <div className="container">
          <div
            style={{
              borderRadius: 24,
              border: "1px solid rgba(255,255,255,.1)",
              background:
                "linear-gradient(160deg, rgba(255,255,255,.07), rgba(255,255,255,.02))",
              padding: "30px 34px",
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 22,
              textAlign: "center",
            }}
          >
            {[
              { n: `${products.length * 25}+`, l: "شنطة متوفرة" },
              { n: `${brands.length}`, l: "متجر موثق" },
              { n: "٥٠٠+", l: "ماركة مصرية" },
              { n: "٤.٩/٥", l: "تقييم العملاء" },
            ].map((s) => (
              <div key={s.l}>
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontWeight: 800,
                    fontSize: "clamp(22px,2.6vw,32px)",
                    color: "#fff",
                  }}
                >
                  {s.n}
                </div>
                <div style={{ fontSize: 12.5, color: "var(--muted)" }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
