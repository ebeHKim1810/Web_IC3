/** Vẽ lại toàn bộ hình SVG trong public/. Chạy: npm run ve */
import { mkdirSync, writeFileSync } from "node:fs";
import { CAC_NHAN_VAT, veNhanVat } from "./nhan-vat";
import { HINH } from "./hinh";

mkdirSync("public/nhan-vat", { recursive: true });
mkdirSync("public/hinh", { recursive: true });
for (const id of CAC_NHAN_VAT) for (const tt of ["chao", "goi-y", "vui", "dong-vien", "tinh"] as const) {
  writeFileSync(`public/nhan-vat/${id}-${tt}.svg`, veNhanVat(id, tt));
}
for (const [ten, svg] of Object.entries(HINH)) writeFileSync(`public/hinh/${ten}.svg`, svg);
console.log(`✔ ${CAC_NHAN_VAT.length} nhân vật, ${Object.keys(HINH).length} hình`);
