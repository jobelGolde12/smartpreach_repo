import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-XSS-Protection", value: "1; mode=block" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=()" },
  // CSP relaxed for bible-api.com + mymemory + fonts; tighten if needed
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: https:",
      "connect-src 'self' https://bible-api.com https://api.mymemory.translated.net http://localhost:11434",
      "frame-ancestors 'self'",
    ].join("; "),
  },
];

// First visit: `/` sends browsers without this cookie to the welcome page, and loading
// the welcome page sets it, so each browser is redirected only until it has seen it.
const WELCOME_COOKIE = "sp_welcomed";
const welcomeHeaders = {
  source: "/welcome",
  headers: [{ key: "Set-Cookie", value: `${WELCOME_COOKIE}=1; Path=/; Max-Age=31536000; SameSite=Lax` }],
};

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,
  turbopack: {},
  async redirects() {
    return [
      {
        source: "/",
        missing: [{ type: "cookie", key: WELCOME_COOKIE }],
        destination: "/welcome",
        permanent: false,
      },
    ];
  },
  // eslint and typescript checks enforced in CI; keep build fast locally
  async headers() {
    // In development, do NOT send immutable cache headers — they hide HMR updates behind browser cache.
    if (process.env.NODE_ENV !== 'production') {
      return [
        {
          source: "/(.*)",
          headers: securityHeaders,
        },
        welcomeHeaders,
      ];
    }
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      welcomeHeaders,
      {
        source: "/(.*)\\.(js|css|woff2)",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  // Image optimization: enable WebP/AVIF where supported
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
