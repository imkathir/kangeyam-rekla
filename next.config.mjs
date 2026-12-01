/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  allowedDevOrigins: ["*.e2b.app"],
};
export default nextConfig;
