import Link from "next/link";
import { ChevronLeft } from "./Icons";

export default function CategoryCard({ category }) {
  return (
    <Link href={`/category/${category.slug}`} className="cat-card">
      <img src={category.image} alt={category.name} loading="lazy" />
      <span className="cat-label">
        <span className="chev">
          <ChevronLeft size={13} />
        </span>
        {category.name}
      </span>
    </Link>
  );
}
