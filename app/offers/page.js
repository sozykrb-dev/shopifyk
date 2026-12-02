import Link from "next/link";
import { getCatalog, onSaleOf } from "@/lib/store";
import { brandColorIn } from "@/lib/data";
import Listing from "@/components/Listing";

export const metadata = {
  title: "عروض خاصة",
  description: "أقوى عروض وخصومات الشنط من متاجر ماريمة الموثقة.",
};

export default async function OffersPage() {
  const catalog = await getCatalog();
  const products = onSaleOf(catalog.products);
  const brandColor = (slug) => brandColorIn(catalog.brands, slug);

  return (
    <div className="page">
      <div className="container">
        <nav className="breadcrumbs">
          <Link href="/">الرئيسية</Link>
          <span>/</span>
          <span className="current">عروض خاصة</span>
        </nav>

        <div
          style={{
            borderRadius: 24,
            padding: "34px 38px",
            marginBottom: 26,
            background:
              "radial-gradient(90% 160% at 100% 0%, rgba(255,210,200,.3), rgba(255,210,200,0) 60%), linear-gradient(120deg,#7d4256,#5e3243 55%,#452636)",
            border: "1px solid rgba(255,255,255,.12)",
            display: "flex",
            alignItems: "center",
            gap: 24,
            flexWrap: "wrap",
          }}
        >
          <div>
            <div className="offer-eyebrow">WEEKLY DEALS</div>
            <h1 style={{ fontSize: "clamp(24px,3vw,34px)", color: "#fff" }}>
              عروض الأسبوع — لحد ٤٠٪ خصم
            </h1>
            <p style={{ color: "rgba(255,255,255,.8)", fontSize: 14, marginTop: 8 }}>
              أسعار مخفضة على {products.length} شنطة من متاجر مختارة، والكميات محدودة.
            </p>
          </div>
          <div style={{ marginInlineStart: "auto", display: "flex", gap: 10, flexWrap: "wrap" }}>
            <span className="offer-code">MARYMA20</span>
            <span className="offer-code" style={{ letterSpacing: 1 }}>
              FREESHIP
            </span>
          </div>
        </div>

        <div className="chips-row">
          <span className="chip">شحن مجاني فوق ١٥٠٠ ج.م</span>
          <span className="chip">دفع عند الاستلام</span>
          <span className="chip">استبدال ١٤ يوم</span>
        </div>

        <Listing products={products} />
      </div>
    </div>
  );
}
