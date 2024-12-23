/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // swcMinify: true,
  images: {
    domains: ["picsum.photos"],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    // If you need to temporarily ignore type errors to test production:
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
