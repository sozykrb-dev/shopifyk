"use client";

import Link from "next/link";
import Logo from "./Logo";
import { SITE } from "@/lib/data";
import { useShop } from "./ShopProvider";
import {
  PhoneIcon,
  MailIcon,
  LocationIcon,
  InstagramIcon,
  FacebookIcon,
  TiktokIcon,
  WhatsappIcon,
} from "./Icons";

export default function Footer() {
  const { categories, brands } = useShop();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col footer-brand">
            <Logo />
            <p>
              ماريمة أكبر تجمع لمتاجر الشنط في مصر — بنجمع لك أحسن المحلات
              والبراندات المحلية الموثقة في مكان واحد، بأسعار واضحة وشحن لكل
              المحافظات.
            </p>
            <div className="footer-social">
              <a href={SITE.instagram} aria-label="انستجرام" target="_blank" rel="noreferrer">
                <InstagramIcon size={18} />
              </a>
              <a href={SITE.facebook} aria-label="فيسبوك" target="_blank" rel="noreferrer">
                <FacebookIcon size={18} />
              </a>
              <a href={SITE.tiktok} aria-label="تيك توك" target="_blank" rel="noreferrer">
                <TiktokIcon size={18} />
              </a>
              <a href={`https://wa.me/${SITE.whatsapp}`} aria-label="واتساب" target="_blank" rel="noreferrer">
                <WhatsappIcon size={18} />
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4>تسوقي</h4>
            <div className="footer-links">
              {categories.slice(0, 6).map((c) => (
                <Link key={c.slug} href={`/category/${c.slug}`}>
                  {c.name}
                </Link>
              ))}
              <Link href="/offers">عروض خاصة</Link>
            </div>
          </div>

          <div className="footer-col">
            <h4>المتاجر</h4>
            <div className="footer-links">
              {brands.slice(0, 6).map((b) => (
                <Link key={b.slug} href={`/brand/${b.slug}`}>
                  {b.name}
                </Link>
              ))}
              <Link href="/brands">كل المتاجر</Link>
            </div>
          </div>

          <div className="footer-col">
            <h4>خدمة العملاء</h4>
            <div className="footer-links">
              <Link href="/track">تتبع الطلب</Link>
              <Link href="/help">الأسئلة الشائعة</Link>
              <Link href="/help#shipping">الشحن والتوصيل</Link>
              <Link href="/help#returns">الاستبدال والاسترجاع</Link>
              <Link href="/stores">فروع المتاجر</Link>
              <Link href="/about">عن ماريمة</Link>
            </div>
          </div>

          <div className="footer-col">
            <h4>تواصلي معنا</h4>
            <div className="footer-contact">
              <div>
                <PhoneIcon size={16} />
                <span>
                  الخط الساخن: <strong style={{ color: "#fff" }}>{SITE.phone}</strong>
                  <br />
                  من ١٠ ص إلى ١٠ م طول الأسبوع
                </span>
              </div>
              <div>
                <MailIcon size={16} />
                <span>{SITE.email}</span>
              </div>
              <div>
                <LocationIcon size={16} />
                <span>{SITE.address}</span>
              </div>
            </div>
            <div className="pay-row">
              <span className="pay-chip">VISA</span>
              <span className="pay-chip">MASTERCARD</span>
              <span className="pay-chip">MEEZA</span>
              <span className="pay-chip">FAWRY</span>
              <span className="pay-chip">COD</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} MARYMA — جميع الحقوق محفوظة. صُنع بحب في القاهرة.
          </span>
          <div className="links">
            <Link href="/help">الشروط والأحكام</Link>
            <Link href="/help">سياسة الخصوصية</Link>
            <Link href="/help">سياسة الاستبدال</Link>
            <Link href="/admin">لوحة التحكم</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
