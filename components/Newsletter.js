"use client";

import React, { useState } from "react";
import { useShop } from "./ShopProvider";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const { showToast } = useShop();

  const submit = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      showToast("اكتبي بريد إلكتروني صحيح");
      return;
    }
    showToast("تم الاشتراك! كود الخصم في بريدك 💌");
    setEmail("");
  };

  return (
    <section className="section tight">
      <div className="container">
        <div className="newsletter">
          <div>
            <h3>خدي ١٠٪ على أول طلب 💌</h3>
            <p>
              اشتركي في نشرة ماريمة واعرفي أول واحدة عن العروض الجديدة،
              الإصدارات المحدودة وخصومات المتاجر.
            </p>
          </div>
          <form className="newsletter-form" onSubmit={submit}>
            <input
              type="email"
              placeholder="بريدك الإلكتروني"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label="البريد الإلكتروني"
            />
            <button type="submit">اشتركي</button>
          </form>
        </div>
      </div>
    </section>
  );
}
