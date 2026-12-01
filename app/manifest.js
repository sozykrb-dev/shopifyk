export default function manifest() {
  return {
    name: "ماريمة MARYMA — أكبر تجمع لمتاجر الشنط في مصر",
    short_name: "ماريمة",
    description:
      "كل الماركات وكل الستايلات في مكان واحد: شنط نسائية، رجالية، سواريه، كاجوال وسفر.",
    start_url: "/",
    display: "standalone",
    background_color: "#3a2430",
    theme_color: "#2a1c23",
    lang: "ar",
    dir: "rtl",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/images/cat-women.jpg", sizes: "512x512", type: "image/jpeg" },
    ],
  };
}
