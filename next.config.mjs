/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static files in `out/`, for Cloudflare Pages. There is no image optimizer without a server.
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
