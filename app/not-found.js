import Link from "next/link";
import { BagIcon, ArrowLeft } from "@/components/Icons";

export default function NotFound() {
  return (
    <div className="page" style={{ minHeight: "56vh", display: "grid", placeItems: "center" }}>
      <div className="container" style={{ textAlign: "center" }}>
        <div
          style={{
            width: 88,
            height: 88,
            borderRadius: "50%",
            display: "grid",
            placeItems: "center",
            background: "rgba(255,255,255,.07)",
            margin: "0 auto 20px",
            color: "var(--rose-300)",
          }}
        >
          <BagIcon size={36} />
        </div>
        <h1 style={{ fontSize: "clamp(26px,3vw,38px)", color: "#fff" }}>
          الصفحة مش موجودة
        </h1>
        <p style={{ color: "var(--muted)", marginTop: 10, fontSize: 14 }}>
          يمكن الرابط اتغير أو الشنطة خلصت. ابدأي من الصفحة الرئيسية.
        </p>
        <Link href="/" className="btn btn-primary" style={{ marginTop: 22 }}>
          الرئيسية
          <ArrowLeft size={17} />
        </Link>
      </div>
    </div>
  );
}
