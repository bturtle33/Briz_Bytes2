/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
    ],
  },
  eslint: {
    // Keep builds unblocked on Vercel while you iterate; run `npm run lint` locally.
    ignoreDuringBuilds: true,
  },
};

module.exports = nextConfig;
