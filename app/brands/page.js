import Link from "next/link";
import { getCatalog, productsInBrand } from "@/lib/store";
import { brandColorIn } from "@/lib/data";
import { StarIcon, ArrowLeft, CheckIcon } from "@/components/Icons";

export const metadata = {
  title: "جميع المتاجر",
  description: "كل متاجر الشنط الموثقة على ماريمة — براندات مصرية مختارة بعناية.",
};

export default async function BrandsPage() {
  const { products, brands } = await getCatalog();
  const brandColor = (slug) => brandColorIn(brands, slug);

  return (
    <div className="page">
      <div className="container">
        <nav className="breadcrumbs">
          <Link href="/">الرئيسية</Link>
          <span>/</span>
          <span className="current">جميع المتاجر</span>
        </nav>

        <div className="page-title-bar">
          <div>
            <h1>جميع المتاجر</h1>
            <p className="sub">
              {brands.length} متجر موثق — كل واحد اتختار بعد مراجعة الجودة والتقييمات
            </p>
          </div>
        </div>

        <div className="brand-page-grid">
          {brands.map((b) => {
            const count = productsInBrand(products, b.slug).length;
            return (
              <Link key={b.slug} href={`/brand/${b.slug}`} className="brand-page-card">
                <div className="head">
                  <span className="brand-mono" style={{ background: brandColor(b.slug) }}>
                    {b.name.replace(/^ال/, "").charAt(0)}
                  </span>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: "#fff" }}>{b.name}</div>
                    <div className="brand-meta">
                      <StarIcon size={11} filled /> {b.rating} · {b.city} · من {b.since}
                    </div>
                  </div>
                  <span
                    style={{
                      marginInlineStart: "auto",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      fontSize: 10.5,
                      fontWeight: 700,
                      color: "#9ee0b4",
                      background: "rgba(143,211,166,.14)",
                      padding: "3px 9px",
                      borderRadius: 999,
                    }}
                  >
                    <CheckIcon size={10} /> موثق
                  </span>
                </div>
                <p className="bio">{b.bio}</p>
                <div className="foot">
                  <span>{count} منتج</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--rose-200)", fontWeight: 700 }}>
                    زيارة المتجر
                    <ArrowLeft size={14} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
