import type { NextConfig } from "next";

// 로컬 데모: DB/파일을 요청 시점에 읽으므로 cacheComponents는 사용하지 않는다.
const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3"],
  devIndicators: false, // 시연 화면 캡처 시 개발 표시 버튼 숨김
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
