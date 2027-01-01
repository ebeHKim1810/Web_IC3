import { defineConfig } from "@playwright/test";

// Giá trị chỉ dùng cho bản web chạy thử trên localhost, với database riêng trong .tmp/e2e.
export const ENV_E2E = {
  DATABASE_URL: "", PGLITE_DIR: ".tmp/e2e/pglite", STORAGE_DIR: ".tmp/e2e/storage",
  ADMIN_EMAIL: "test@example.com", ADMIN_PASSWORD: "mat-khau-thu-nghiem", ADMIN_TEN: "Cô Test",
  DEMO_MA_LOP: "TEST5A", DEMO_PIN_AN: "2580", DEMO_PIN_BINH: "3691", DEMO_PIN_CHI: "4702",
};

export default defineConfig({
  testDir: "tests/e2e",
  workers: 3,
  // Luồng chính chạy trước (có bước duyệt nội dung); ba cỡ màn hình chạy song song, mỗi cỡ một học sinh.
  projects: [
    { name: "luong", testMatch: "luong-chinh.spec.ts" },
    { name: "hien-thi", testMatch: "hien-thi.spec.ts", dependencies: ["luong"], fullyParallel: true },
  ],
  timeout: 90_000,
  reporter: "list",
  use: { baseURL: "http://localhost:3211", channel: process.platform === "win32" ? "msedge" : undefined, viewport: { width: 1366, height: 768 }, locale: "vi-VN" },
  webServer: {
    command: "tsx scripts/e2e-chuan-bi.ts && next start -p 3211",
    url: "http://localhost:3211", env: ENV_E2E, timeout: 120_000, reuseExistingServer: false,
  },
});
