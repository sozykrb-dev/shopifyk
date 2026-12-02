import "@fontsource/cairo/400.css";
import "@fontsource/cairo/600.css";
import "@fontsource/cairo/700.css";
import "@fontsource/cairo/800.css";
import "@fontsource/tajawal/400.css";
import "@fontsource/tajawal/500.css";
import "@fontsource/tajawal/700.css";
import "@fontsource/tajawal/800.css";
import "@fontsource/playfair-display/400.css";
import "@fontsource/playfair-display/500.css";
import "@fontsource/playfair-display/600.css";
import "./globals.css";
import "./pages.css";

import { ShopProvider } from "@/components/ShopProvider";
import StoreChrome from "@/components/StoreChrome";
import { getCatalog } from "@/lib/store";

export const metadata = {
  metadataBase: new URL("https://maryma.shop"),
  title: {
    default: "ماريمة MARYMA | أكبر تجمع لمتاجر الشنط في مصر",
    template: "%s | ماريمة",
  },
  description:
    "ماريمة — أكبر تجمع لمتاجر الشنط في مصر. كل الماركات وكل الستايلات في مكان واحد: شنط نسائية، رجالية، سواريه، كاجوال وسفر. شحن سريع لكل مصر ودفع عند الاستلام.",
  keywords: [
    "شنط حريمي",
    "شنط نسائية",
    "متاجر شنط مصر",
    "ماريمة",
    "MARYMA",
    "شنط سواريه",
    "شنط سفر",
  ],
  openGraph: {
    title: "ماريمة MARYMA | أكبر تجمع لمتاجر الشنط في مصر",
    description:
      "كل الماركات .. كل الستايلات .. في مكان واحد. تسوقي من ٥٠٠+ ماركة موثوقة.",
    images: ["/images/hero.jpg"],
    type: "website",
    locale: "ar_EG",
  },
  icons: { icon: "/icon.svg" },
};

export const viewport = {
  themeColor: "#2a1c23",
  width: "device-width",
  initialScale: 1,
};

// catalog comes from data/db.json (admin-editable) so pages render per request
export const dynamic = "force-dynamic";

export default async function RootLayout({ children }) {
  const catalog = await getCatalog();

  return (
    <html lang="ar" dir="rtl">
      <body>
        <ShopProvider catalog={catalog}>
          <StoreChrome>{children}</StoreChrome>
        </ShopProvider>
      </body>
    </html>
  );
}
