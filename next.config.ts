import type { NextConfig } from "next";

const config: NextConfig = {
  // PGlite có file WASM, không được đóng gói chung.
  serverExternalPackages: ["@electric-sql/pglite", "postgres"],
  poweredByHeader: false,
  // Không để Next.js tự tạo AGENTS.md; hướng dẫn dự án nằm ở CLAUDE.md.
  agentRules: false,
  // Cho phép bản build của test dùng thư mục riêng, không đụng bản đang chạy.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "same-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default config;
