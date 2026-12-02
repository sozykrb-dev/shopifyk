/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // lets the test suite build into its own folder so it never disturbs a
  // running `npm run dev` preview (see tests/e2e/run.mjs)
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
