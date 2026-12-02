import Link from "next/link";
import { notFound } from "next/navigation";
import { getCatalog, productsInBrand } from "@/lib/store";
import { brandColorIn } from "@/lib/data";
import Listing from "@/components/Listing";
import { StarIcon, CheckIcon, LocationIcon, ClockIcon, PhoneIcon } from "@/components/Icons";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { brands } = await getCatalog();
  const brand = brands.find((b) => b.slug === slug);
  if (!brand) return { title: "المتجر غير موجود" };
  return { title: brand.name, description: brand.bio };
}

export default async function BrandPage({ params }) {
  const { slug } = await params;
  const { products: allProducts, brands, stores } = await getCatalog();
  const brand = brands.find((b) => b.slug === slug);
  if (!brand) notFound();

  const products = productsInBrand(allProducts, slug);
  const store = stores.find((s) => s.brand === slug);
  const brandColor = (value) => brandColorIn(brands, value);

  return (
    <div className="page">
      <div className="container">
        <nav className="breadcrumbs">
          <Link href="/">الرئيسية</Link>
          <span>/</span>
          <Link href="/brands">المتاجر</Link>
          <span>/</span>
          <span className="current">{brand.name}</span>
        </nav>

        <div
          style={{
            display: "flex",
            gap: 20,
            alignItems: "center",
            flexWrap: "wrap",
            padding: "26px 28px",
            borderRadius: 22,
            border: "1px solid rgba(255,255,255,.1)",
            background:
              "linear-gradient(150deg, rgba(255,255,255,.08), rgba(255,255,255,.02))",
            marginBottom: 26,
          }}
        >
          <span
            className="brand-mono"
            style={{ background: brandColor(brand.slug), width: 64, height: 64, fontSize: 24 }}
          >
            {brand.name.replace(/^ال/, "").charAt(0)}
          </span>
          <div style={{ flex: 1, minWidth: 220 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <h1 style={{ fontSize: "clamp(22px,2.6vw,30px)", color: "#fff" }}>{brand.name}</h1>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  fontSize: 11,
                  fontWeight: 700,
                  color: "#9ee0b4",
                  background: "rgba(143,211,166,.14)",
                  padding: "3px 9px",
                  borderRadius: 999,
                }}
              >
                <CheckIcon size={11} /> متجر موثق
              </span>
            </div>
            <p style={{ color: "var(--muted)", fontSize: 13.5, marginTop: 6, maxWidth: 640 }}>
              {brand.bio}
            </p>
            <div className="brand-meta" style={{ marginTop: 8, gap: 14, flexWrap: "wrap" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                <StarIcon size={12} filled /> {brand.rating} تقييم
              </span>
              <span>· {brand.city}</span>
              <span>· بدأ من {brand.since}</span>
              <span>· {products.length} منتج</span>
            </div>
          </div>

          {store && (
            <div
              style={{
                fontSize: 12,
                color: "var(--muted)",
                lineHeight: 2,
                borderInlineStart: "1px solid rgba(255,255,255,.12)",
                paddingInlineStart: 18,
              }}
            >
              <div style={{ display: "flex", gap: 7 }}>
                <LocationIcon size={14} /> {store.mall} — {store.city}
              </div>
              <div style={{ display: "flex", gap: 7 }}>
                <ClockIcon size={14} /> {store.hours}
              </div>
              <div style={{ display: "flex", gap: 7 }}>
                <PhoneIcon size={14} /> {store.phone}
              </div>
            </div>
          )}
        </div>

        <Listing products={products} emptyText="المتجر مفيش فيه منتجات متاحة دلوقتي" />
      </div>
    </div>
  );
}
