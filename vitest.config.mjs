import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { transform } from "esbuild";
import { fileURLToPath } from "node:url";

// Next.js allows JSX inside plain .js files; Vite does not, so pre-transform
// those modules before Vite's own esbuild pass sees them.
const jsxInJs = {
  name: "maryma:jsx-in-js",
  enforce: "pre",
  async transform(code, id) {
    if (id.includes("node_modules")) return null;
    if (!/\.js$/.test(id.split("?")[0])) return null;
    if (!/<[A-Za-z/>]/.test(code)) return null;
    const result = await transform(code, {
      loader: "jsx",
      jsx: "automatic",
      format: "esm",
      sourcemap: true,
      sourcefile: id,
    });
    return { code: result.code, map: result.map };
  },
};

export default defineConfig({
  plugins: [jsxInJs, react({ include: /\.(js|jsx)$/ })],
  esbuild: { jsx: "automatic" },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.js"],
    include: ["tests/unit/**/*.test.{js,jsx}"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: ["lib/**/*.js", "components/**/*.js"],
      exclude: ["components/Icons.js"],
    },
  },
});
