import Link from "next/link";
import { FAQ, SITE } from "@/lib/data";
import Faq from "@/components/Faq";
import { TruckIcon, RefreshIcon, ShieldIcon, PhoneIcon, WhatsappIcon, MailIcon } from "@/components/Icons";

export const metadata = {
  title: "المساعدة والدعم",
  description: "الأسئلة الشائعة عن الشحن والاستبدال وطرق الدفع في ماريمة.",
};

export default function HelpPage() {
  return (
    <div className="page">
      <div className="container content-narrow">
        <nav className="breadcrumbs">
          <Link href="/">الرئيسية</Link>
          <span>/</span>
          <span className="current">المساعدة</span>
        </nav>

        <div className="page-title-bar">
          <div>
            <h1>مركز المساعدة</h1>
            <p className="sub">كل حاجة عن الشحن، الاستبدال، والدفع — في مكان واحد</p>
          </div>
        </div>

        <div className="feature-grid" style={{ marginBottom: 30 }}>
          <div className="feature" id="shipping">
            <span className="feature-icon">
              <TruckIcon size={21} />
            </span>
            <div>
              <h4>الشحن</h4>
              <p>من ٢٤ لـ ٤٨ ساعة في القاهرة والجيزة، ومن ٢ لـ ٤ أيام لباقي المحافظات.</p>
            </div>
          </div>
          <div className="feature" id="returns">
            <span className="feature-icon">
              <RefreshIcon size={21} />
            </span>
            <div>
              <h4>الاستبدال</h4>
              <p>١٤ يوم استبدال أو استرجاع مجاني لو المنتج بحالته.</p>
            </div>
          </div>
          <div className="feature">
            <span className="feature-icon">
              <ShieldIcon size={21} />
            </span>
            <div>
              <h4>الأصالة</h4>
              <p>كل شنطة بشهادة أصالة وكارت ضمان من المتجر البايع.</p>
            </div>
          </div>
          <div className="feature">
            <span className="feature-icon">
              <PhoneIcon size={21} />
            </span>
            <div>
              <h4>دعم ٧ أيام</h4>
              <p>فريق خدمة العملاء متاح من ١٠ ص لـ ١٠ م كل يوم.</p>
            </div>
          </div>
        </div>

        <h2 style={{ color: "#fff", fontSize: 22, marginBottom: 16 }}>الأسئلة الشائعة</h2>
        <Faq items={FAQ} />

        <div
          style={{
            marginTop: 30,
            padding: "26px 28px",
            borderRadius: 20,
            border: "1px solid rgba(255,255,255,.1)",
            background: "linear-gradient(150deg, rgba(255,255,255,.07), rgba(255,255,255,.02))",
            display: "flex",
            gap: 18,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <div style={{ flex: 1, minWidth: 220 }}>
            <h3 style={{ color: "#fff", fontSize: 18 }}>لسه عندك سؤال؟</h3>
            <p style={{ color: "var(--muted)", fontSize: 13.5, marginTop: 6 }}>
              كلمينا على الخط الساخن {SITE.phone} أو ابعتيلنا على واتساب وهنرد في دقايق.
            </p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <a href={`tel:${SITE.phone}`} className="btn btn-primary btn-sm">
              <PhoneIcon size={16} />
              اتكلمي معانا
            </a>
            <a
              href={`https://wa.me/${SITE.whatsapp}`}
              className="btn btn-ghost btn-sm"
              target="_blank"
              rel="noreferrer"
            >
              <WhatsappIcon size={16} />
              واتساب
            </a>
            <a href={`mailto:${SITE.email}`} className="btn btn-ghost btn-sm">
              <MailIcon size={16} />
              إيميل
            </a>
          </div>
        </div>

        <div className="prose" style={{ marginTop: 34 }}>
          <h2>سياسة الاستبدال والاسترجاع</h2>
          <ul>
            <li>يحق لك الاستبدال أو الاسترجاع خلال ١٤ يوم من تاريخ الاستلام.</li>
            <li>المنتج لازم يكون بحالته الأصلية مع الكارتونة والفاتورة وكارت الضمان.</li>
            <li>في حالة الاسترجاع، المبلغ بيرجع على نفس طريقة الدفع خلال ٥–٧ أيام عمل.</li>
            <li>المنتجات المصنوعة خصيصًا (التطريز بالاسم) غير قابلة للاسترجاع.</li>
          </ul>

          <h2>سياسة الخصوصية</h2>
          <p>
            بنستخدم بياناتك (الاسم، رقم الموبايل، العنوان) لتوصيل الطلب فقط، ومش
            بنشاركها مع أي طرف تالت غير شركة الشحن. تقدر تطلب حذف بياناتك في أي وقت
            عن طريق خدمة العملاء.
          </p>

          <h2>الشروط والأحكام</h2>
          <p>
            كل المنتجات المعروضة على ماريمة بتبيعها متاجر موثقة مستقلة، وماريمة
            بتوفر المنصة والدفع والشحن. الأسعار بالجنيه المصري وممكن تتغير حسب
            المتجر، وسعر الطلب هو السعر المعروض وقت إتمام الشراء.
          </p>
        </div>
      </div>
    </div>
  );
}
