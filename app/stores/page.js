import Link from "next/link";
import { STORES, BRANDS, brandColor } from "@/lib/data";
import { LocationIcon, ClockIcon, PhoneIcon, ArrowLeft } from "@/components/Icons";

export const metadata = {
  title: "فروع المتاجر",
  description: "فروع متاجر ماريمة في القاهرة والإسكندرية — المواعيد والعناوين.",
};

export default function StoresPage() {
  const cities = [...new Set(STORES.map((s) => s.city))];

  return (
    <div className="page">
      <div className="container">
        <nav className="breadcrumbs">
          <Link href="/">الرئيسية</Link>
          <span>/</span>
          <span className="current">فروع المتاجر</span>
        </nav>

        <div className="page-title-bar">
          <div>
            <h1>فروع المتاجر</h1>
            <p className="sub">
              {STORES.length} فرع في {cities.length} محافظات — تقدر تروح تجربي الشنطة قبل ما تشتريها
            </p>
          </div>
        </div>

        <div className="store-grid">
          {STORES.map((s) => {
            const brand = BRANDS.find((b) => b.slug === s.brand);
            return (
              <div className="store-card" key={s.brand}>
                <span className="pin">
                  <LocationIcon size={20} />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 9, flexWrap: "wrap" }}>
                    <h4>{brand?.name}</h4>
                    <span
                      className="brand-mono"
                      style={{
                        width: 18,
                        height: 18,
                        fontSize: 9,
                        background: brandColor(s.brand),
                      }}
                    >
                      {brand?.name.replace(/^ال/, "").charAt(0)}
                    </span>
                  </div>
                  <p>
                    {s.mall} — {s.city}
                    <br />
                    {s.floor}
                  </p>
                  <div className="store-tags">
                    <span>
                      <ClockIcon size={11} style={{ display: "inline", verticalAlign: "-1px" }} />{" "}
                      {s.hours}
                    </span>
                    <span>
                      <PhoneIcon size={11} style={{ display: "inline", verticalAlign: "-1px" }} />{" "}
                      {s.phone}
                    </span>
                  </div>
                  <Link
                    href={`/brand/${s.brand}`}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      marginTop: 12,
                      fontSize: 12.5,
                      fontWeight: 700,
                      color: "var(--rose-200)",
                    }}
                  >
                    تسوقي من المتجر أونلاين
                    <ArrowLeft size={14} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
