import type { NextConfig } from "next";

const raw = process.env.NEXT_PUBLIC_BASE_PATH;
const basePath = raw === "none" ? "" : (raw ?? "/lingua-map").replace(/\/$/, "");

const nextConfig: NextConfig = {
  basePath,
  poweredByHeader: false,
  reactStrictMode: true,
  async redirects() {
    if (!basePath) return [];
    return [{ source: "/", destination: basePath, permanent: false, basePath: false }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
