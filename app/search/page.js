import Link from "next/link";
import { searchProducts, PRODUCTS, bestSellers } from "@/lib/data";
import Listing from "@/components/Listing";

export const metadata = {
  title: "نتائج البحث",
};

export default async function SearchPage({ searchParams }) {
  const { q = "" } = await searchParams;
  const query = String(q).trim();
  const results = query ? searchProducts(query) : [];

  return (
    <div className="page">
      <div className="container">
        <nav className="breadcrumbs" aria-label="مسار التنقل">
          <Link href="/">الرئيسية</Link>
          <span>/</span>
          <span className="current">البحث</span>
        </nav>

        <div className="page-title-bar">
          <div>
            <h1>
              {query ? `نتائج البحث عن «${query}»` : "كل الشنط"}
            </h1>
            <p className="sub">
              {query
                ? `${results.length} منتج مطابق`
                : `اتفرجي على ${PRODUCTS.length} شنطة من متاجر ماريمة`}
            </p>
          </div>
        </div>

        <Listing
          products={query ? results : bestSellers().concat(PRODUCTS).slice(0, 40)}
          emptyText={`مفيش نتائج لـ «${query}»`}
        />
      </div>
    </div>
  );
}
