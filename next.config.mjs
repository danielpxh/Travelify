/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Load only the parts of big icon and UI libraries that the pages use.
  experimental: {
    optimizePackageImports: ["lucide-react", "react-icons", "antd", "@radix-ui/react-icons"],
  },
  // swcMinify: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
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
