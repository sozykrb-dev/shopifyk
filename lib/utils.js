export const CURRENCIES = {
  EGP: { code: "EGP", symbol: "ج.م", rate: 1, label: "جنيه مصري" },
  SAR: { code: "SAR", symbol: "ر.س", rate: 0.076, label: "ريال سعودي" },
  AED: { code: "AED", symbol: "د.إ", rate: 0.074, label: "درهم إماراتي" },
  USD: { code: "USD", symbol: "$", rate: 0.0205, label: "دولار أمريكي" },
};

export function convert(amountEGP, currency = "EGP") {
  const cur = CURRENCIES[currency] || CURRENCIES.EGP;
  return amountEGP * cur.rate;
}

export function formatPrice(amountEGP, currency = "EGP") {
  const cur = CURRENCIES[currency] || CURRENCIES.EGP;
  const value = convert(amountEGP, currency);
  const rounded =
    currency === "EGP"
      ? Math.round(value)
      : Math.round(value * 100) / 100;
  const str = rounded.toLocaleString("en-US", {
    minimumFractionDigits: currency === "EGP" ? 0 : 2,
    maximumFractionDigits: 2,
  });
  if (currency === "USD") return `$${str}`;
  return `${str} ${cur.symbol}`;
}

export function discountPercent(price, oldPrice) {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function arabicNumber(n) {
  return Number(n).toLocaleString("ar-EG");
}

const ARABIC_LATIN = {
  ا: "a", أ: "a", إ: "e", آ: "a", ب: "b", ت: "t", ث: "th", ج: "g",
  ح: "h", خ: "kh", د: "d", ذ: "z", ر: "r", ز: "z", س: "s", ش: "sh",
  ص: "s", ض: "d", ط: "t", ظ: "z", ع: "a", غ: "gh", ف: "f", ق: "q",
  ك: "k", ل: "l", م: "m", ن: "n", ه: "h", و: "w", ي: "y", ى: "a",
  ة: "a", ء: "", ئ: "y", ؤ: "w", "٠": "0", "١": "1", "٢": "2",
  "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
};

/** Arabic → latin letters so slugs stay readable inside URLs */
export function transliterate(value) {
  return String(value ?? "")
    .replace(/[\u064B-\u0652\u0670]/g, "") // diacritics
    .split("")
    .map((char) => (char in ARABIC_LATIN ? ARABIC_LATIN[char] : char))
    .join("");
}

export function slugify(text) {
  return transliterate(String(text).trim().toLowerCase())
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
