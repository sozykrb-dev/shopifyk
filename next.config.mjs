/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // lets the test suite build into its own folder so it never disturbs a
  // running `npm run dev` preview (see tests/e2e/run.mjs)
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // the Arena preview proxy serves the dev server from a *.e2b.app host
  allowedDevOrigins: ["*.e2b.app", "localhost", "127.0.0.1"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
