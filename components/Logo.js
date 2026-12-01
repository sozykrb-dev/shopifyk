import Link from "next/link";

export default function Logo({ small = false, href = "/" }) {
  return (
    <Link href={href} className={`logo${small ? " small" : ""}`} aria-label="ماريمة">
      <span className="logo-mark">
        <svg
          className="logo-handle"
          width="34"
          height="20"
          viewBox="0 0 34 20"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M2.6 19.2v-8.6C2.6 5.4 6.8 1.6 11.9 1.6h10.2c5.1 0 9.3 3.8 9.3 9v8.6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
        MARYMA
      </span>
      <span className="logo-sub">Bags Maison · Egypt</span>
    </Link>
  );
}
