/** Dựng database và PDF riêng cho kiểm thử, không đụng dữ liệu thật trong data/. */
import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";

if (process.env.PGLITE_DIR !== ".tmp/e2e/pglite") throw new Error("Chỉ chạy script này qua npm run test:e2e.");
rmSync(".tmp/e2e", { recursive: true, force: true });
for (const s of ["db-seed", "db-demo", "pdf"]) {
  const r = spawnSync(process.execPath, ["--import", "tsx", `scripts/${s}.ts`], { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
