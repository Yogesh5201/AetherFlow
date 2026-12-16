/** @type {import('next').NextConfig} */
const rawBackendUrl = (process.env.BACKEND_URL || "").trim().replace(/\/+$/, "");
const backendUrl = /^https?:\/\//i.test(rawBackendUrl) ? rawBackendUrl : "";

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async rewrites() {
    if (!backendUrl) return [];
    return {
      beforeFiles: [
        {
          source: "/api/:path*",
          destination: `${backendUrl}/api/:path*`,
        },
      ],
    };
  },
};

export default nextConfig;
