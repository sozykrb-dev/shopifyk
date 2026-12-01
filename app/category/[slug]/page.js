import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES, getCategory, productsByCategory } from "@/lib/data";
import Listing from "@/components/Listing";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return { title: "الفئة غير موجودة" };
  return {
    title: category.name,
    description: `${category.name} — ${category.tagline}. تسوقي من متاجر ماريمة الموثقة.`,
  };
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  const products = productsByCategory(slug);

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
            {CATEGORIES.filter((c) => c.slug !== slug)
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
