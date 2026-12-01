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
    minimumFractionDigits: currency === "EGP" || currency === "USD" ? 0 : 2,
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

export function slugify(text) {
  return String(text).trim().toLowerCase().replace(/\s+/g, "-");
}
