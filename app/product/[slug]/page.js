import { notFound } from "next/navigation";
import { getCatalog, relatedTo } from "@/lib/store";
import ProductDetail from "@/components/ProductDetail";
import ProductCard from "@/components/ProductCard";
import { StarIcon } from "@/components/Icons";
import JsonLd from "@/components/JsonLd";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { products } = await getCatalog();
  const product = products.find((p) => p.slug === slug);
  if (!product) return { title: "المنتج غير موجود" };
  return {
    title: product.name,
    description: product.desc,
    openGraph: { images: [product.image] },
  };
}

const REVIEWERS = [
  {
    name: "منة ع.",
    date: "قبل ٣ أيام",
    text: "الشنطة أحلى من الصور بكتير، الجلد ناعم والتقفيل ممتاز. وصلت القاهرة في يوم واحد.",
    rating: 5,
  },
  {
    name: "سارة م.",
    date: "قبل أسبوع",
    text: "المقاس مظبوط وبتشيل كل حاجتي. التغليف كان محترم جدًا وفيه كارت ضمان.",
    rating: 5,
  },
  {
    name: "ياسمين ح.",
    date: "قبل أسبوعين",
    text: "جميلة جدًا وبجد لونها زي ما في الصور، بس كنت أتمنى السلسلة أطول شوية.",
    rating: 4,
  },
];

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const { products, brands } = await getCatalog();

  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();

  const related = relatedTo(products, product, 4);
  const brand = brands.find((b) => b.slug === product.brand);

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: [`https://maryma.shop${product.image}`],
    description: product.desc,
    brand: { "@type": "Brand", name: brand?.name },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviews,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "EGP",
      price: product.price,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      url: `https://maryma.shop/product/${product.slug}`,
    },
  };

  return (
    <div className="page">
      <JsonLd data={schema} />
      <ProductDetail product={product} />

      <div className="container">
        <section className="reviews-block">
          <div className="reviews-head">
            <div className="review-score">
              <span className="big">{product.rating.toFixed(1)}</span>
              <div>
                <div className="stars">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <StarIcon key={i} size={16} filled={i < Math.round(product.rating)} />
                  ))}
                </div>
                <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
                  بناءً على {product.reviews} تقييم موثّق
                </div>
              </div>
            </div>
            <button type="button" className="section-link" style={{ marginInlineStart: "auto" }}>
              اكتب تقييمك
            </button>
          </div>

          {REVIEWERS.map((r) => (
            <div className="review-card" key={r.name}>
              <div className="top">
                <span className="who">
                  <span className="avatar">{r.name.charAt(0)}</span>
                  {r.name}
                  <span
                    style={{
                      fontSize: 10.5,
                      color: "#9ee0b4",
                      background: "rgba(143,211,166,.14)",
                      padding: "1px 8px",
                      borderRadius: 999,
                      fontWeight: 700,
                    }}
                  >
                    شراء موثّق
                  </span>
                </span>
                <span className="date">{r.date}</span>
              </div>
              <div className="stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <StarIcon key={i} size={13} filled={i < r.rating} />
                ))}
              </div>
              <p>{r.text}</p>
            </div>
          ))}
        </section>

        <section className="section">
          <div className="section-head">
            <span className="line right" />
            <h2>ممكن يعجبك كمان</h2>
            <span className="line" />
          </div>
          <div className="product-grid">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
