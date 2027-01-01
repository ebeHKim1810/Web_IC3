import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";

const config = [
  ...next,
  ...ts,
  { ignores: [".next/**", ".tmp/**", "data/**", "storage/**", "next-env.d.ts", "test-results/**", "playwright-report/**"] },
  {
    rules: {
      // Hình là SVG/GIF nhỏ tự vẽ, next/image không giúp gì thêm.
      "@next/next/no-img-element": "off",
    },
  },
];
export default config;
