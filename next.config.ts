import type { NextConfig } from "next";
const common = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Content-Security-Policy", value: [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:${process.env.NODE_ENV !== "production" ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self'",
    `connect-src 'self' data: blob:${process.env.NODE_ENV !== "production" ? " ws:" : ""}`,
    "worker-src 'self' blob:", "frame-src 'self'", "frame-ancestors 'self'",
    "object-src 'none'", "base-uri 'self'", "form-action 'self'" ].join("; ") },
];
const config: NextConfig = {
  poweredByHeader: false,
  outputFileTracingRoot: __dirname,
  serverExternalPackages: ["@node-rs/argon2"],
  async headers() {
    return [
      { source: "/:path*", headers: common },
      { source: "/engine/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400" }] },
      { source: "/vendor/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
    ];
  },
};
export default config;
