import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // next dev가 AGENTS.md를 만들지 않게 한다 (AI 안내는 CLAUDE.md 하나로 관리)
  agentRules: false,
  // 실행에 필요한 파일만 .next/standalone에 모은다 (Docker 이미지를 작게)
  output: "standalone",
  cacheComponents: true,
  images: {
    // AVIF를 받을 수 있는 브라우저는 AVIF(WebP보다 약 20% 작다), 아니면 WebP
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        // 서비스 워커는 캐시하지 않아야 고친 버전이 바로 퍼진다
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
