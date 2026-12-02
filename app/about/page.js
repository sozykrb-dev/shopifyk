import Link from "next/link";
import { SITE } from "@/lib/data";
import { getCatalog } from "@/lib/store";
import { ShieldIcon, TruckIcon, StarIcon, ArrowLeft } from "@/components/Icons";

export const metadata = {
  title: "عن ماريمة",
  description: "ماريمة — أكبر تجمع لمتاجر الشنط في مصر. قصتنا، ومهمتنا.",
};

export default async function AboutPage() {
  const { brands, stores } = await getCatalog();

  return (
    <div className="page">
      <div className="container content-narrow">
        <nav className="breadcrumbs">
          <Link href="/">الرئيسية</Link>
          <span>/</span>
          <span className="current">عن ماريمة</span>
        </nav>

        <div
          style={{
            borderRadius: 24,
            overflow: "hidden",
            position: "relative",
            marginBottom: 30,
            minHeight: 300,
            display: "flex",
            alignItems: "center",
          }}
        >
          <img
            src="/images/hero.jpg"
            alt="ماريمة"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(270deg, rgba(38,24,30,.92), rgba(38,24,30,.4))",
            }}
          />
          <div style={{ position: "relative", padding: "38px 34px", maxWidth: 560 }}>
            <div className="offer-eyebrow">OUR STORY</div>
            <h1 style={{ fontSize: "clamp(24px,3vw,34px)", color: "#fff" }}>
              بنجمع أحسن متاجر الشنط في مصر في مكان واحد
            </h1>
            <p style={{ color: "rgba(255,255,255,.82)", fontSize: 14, marginTop: 12, lineHeight: 1.9 }}>
              بدأت ماريمة من فكرة بسيطة: ليه تلفي على المحلات والبراندات واحد واحد؟
              جمعنا {brands.length} متجر موثق و{stores.length} فرع في منصة واحدة.
            </p>
          </div>
        </div>

        <div className="prose">
          <h2>ليه ماريمة؟</h2>
          <p>
            في مصر، الشنطة مش مجرد حاجة بنشيل بيها — هي جزء من الإطلالة والستايل.
            لكن السوق متشتت: محل في مول، براند على إنستجرام، وتاني في ورشة في
            الزمالك. ماريمة بتجمع كل ده في تجربة تسوق واحدة بتجربة دفع واحدة وشحن
            موحد لكل المحافظات.
          </p>

          <h2>المتاجر بتتقبل إزاي؟</h2>
          <ul>
            <li>مراجعة جودة للخامات والتقفيل لكل منتج.</li>
            <li>التحقق من سجل التقييمات والشكاوى السابقة.</li>
            <li>الالتزام بسياسة الاستبدال والاسترجاع خلال ١٤ يوم.</li>
            <li>توفير شهادة أصالة وكارت ضمان مع كل شنطة.</li>
          </ul>

          <h2>أرقامنا</h2>
          <div className="feature-grid" style={{ marginTop: 16 }}>
            <div className="feature">
              <span className="feature-icon">
                <StarIcon size={20} />
              </span>
              <div>
                <h4>٥٠٠+ ماركة</h4>
                <p>براندات مصرية ومتاجر مختارة بعناية.</p>
              </div>
            </div>
            <div className="feature">
              <span className="feature-icon">
                <ShieldIcon size={20} />
              </span>
              <div>
                <h4>{brands.length} متجر موثق</h4>
                <p>كل واحد اتقبل بعد مراجعة جودة كاملة.</p>
              </div>
            </div>
            <div className="feature">
              <span className="feature-icon">
                <TruckIcon size={20} />
              </span>
              <div>
                <h4>٢٧ محافظة</h4>
                <p>شحن لكل أنحاء مصر ودفع عند الاستلام.</p>
              </div>
            </div>
            <div className="feature">
              <span className="feature-icon">
                <StarIcon size={20} />
              </span>
              <div>
                <h4>٤.٩ / ٥</h4>
                <p>تقييم العملاء على الطلبات المكتملة.</p>
              </div>
            </div>
          </div>

          <h2>تواصلي معانا</h2>
          <p>
            الخط الساخن {SITE.phone} — كل يوم من ١٠ ص لـ ١٠ م.
            <br />
            {SITE.email} · {SITE.address}
          </p>
        </div>

        <div style={{ margin: "30px 0" }}>
          <Link href="/brands" className="btn btn-primary">
            اتصفحي المتاجر
            <ArrowLeft size={17} />
          </Link>
        </div>
      </div>
    </div>
  );
}
