import Link from "next/link";
import { notFound } from "next/navigation";
import { getCatalog, productsInCategory } from "@/lib/store";
import Listing from "@/components/Listing";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { categories } = await getCatalog();
  const category = categories.find((c) => c.slug === slug);
  if (!category) return { title: "الفئة غير موجودة" };
  return {
    title: category.name,
    description: `${category.name} — ${category.tagline}. تسوقي من متاجر ماريمة الموثقة.`,
  };
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const { products: allProducts, categories } = await getCatalog();
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const products = productsInCategory(allProducts, slug);

  return (
    <div className="page">
      <div className="container">
        <nav className="breadcrumbs" aria-label="مسار التنقل">
          <Link href="/">الرئيسية</Link>
          <span>/</span>
          <span className="current">{category.name}</span>
        </nav>

        <div className="page-title-bar">
          <div>
            <h1>{category.name}</h1>
            <p className="sub">
              {category.tagline} · {products.length} منتج من متاجر موثقة
            </p>
          </div>
          <div className="pill-tabs">
            {categories.filter((c) => c.slug !== slug)
              .slice(0, 4)
              .map((c) => (
                <Link key={c.slug} href={`/category/${c.slug}`} className="pill-tab">
                  {c.name}
                </Link>
              ))}
          </div>
        </div>

        <Listing products={products} />
      </div>
    </div>
  );
}
