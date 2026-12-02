import Link from "next/link";
import { getCatalog, searchIn, bestSellersOf } from "@/lib/store";
import Listing from "@/components/Listing";

export const metadata = {
  title: "نتائج البحث",
};

export default async function SearchPage({ searchParams }) {
  const { q = "" } = await searchParams;
  const query = String(q).trim();
  const { products, brands, categories } = await getCatalog();
  const results = query ? searchIn(products, brands, categories, query) : [];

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
                : `اتفرجي على ${products.length} شنطة من متاجر ماريمة`}
            </p>
          </div>
        </div>

        <Listing
          products={
            query ? results : bestSellersOf(products).concat(products).slice(0, 40)
          }
          emptyText={`مفيش نتائج لـ «${query}»`}
        />
      </div>
    </div>
  );
}
