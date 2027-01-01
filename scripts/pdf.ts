/** Tạo PDF cho mọi đảo có nội dung. Cách dùng: npm run pdf  (hoặc: npm run pdf -- l1-d7) */
import { chromium, type Browser } from "@playwright/test";
import { layDb } from "../src/server/db";
import { dao, filePdf } from "../src/server/db/schema";
import { taoHtmlIn } from "../src/server/in";
import { LOAI_PDF, nguonPdf, TEN_PDF } from "../src/server/noi-dung";
import { layStorage } from "../src/server/storage";
import { chay } from "./chung";

/** Dùng Edge hoặc Chrome có sẵn trên máy; không có thì dùng Chromium của Playwright. */
async function moTrinhDuyet(): Promise<Browser> {
  for (const channel of ["msedge", "chrome", undefined]) {
    try {
      return await chromium.launch({ channel });
    } catch {
      // Thử trình duyệt kế tiếp.
    }
  }
  throw new Error("Không tìm thấy trình duyệt. Chạy: npx playwright install chromium");
}

void chay(async () => {
  const db = await layDb();
  const loc = process.argv[2];
  const ds = (await db.select().from(dao)).filter((d) => !loc || d.id === loc);
  const tb = await moTrinhDuyet();
  let so = 0;
  try {
    for (const d of ds) for (const loai of LOAI_PDF) {
      const n = await nguonPdf(d.id, loai);
      if (!n) continue;
      const trang = await tb.newPage();
      await trang.setContent(taoHtmlIn(n), { waitUntil: "load" });
      await trang.evaluate(() => document.fonts.ready);
      const pdf = await trang.pdf({
        format: "A4", printBackground: true, margin: { top: "15mm", right: "15mm", bottom: "15mm", left: "15mm" }, displayHeaderFooter: true, headerTemplate: "<span></span>",
        footerTemplate: '<div style="width:100%;text-align:center;font:12pt Arial,sans-serif;color:#1d1626">Trang <span class="pageNumber"></span>/<span class="totalPages"></span></div>',
      });
      await trang.close();
      const soTrang = pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length ?? 1;
      const id = `${d.id}-${loai}`;
      const gt = { id, daoId: d.id, loai, khoaLuu: `pdf/${id}.pdf`, hashNguon: n.hash, kichThuoc: pdf.length, soTrang, taoLuc: new Date() };
      await layStorage().ghi(gt.khoaLuu, pdf);
      await db.insert(filePdf).values(gt).onConflictDoUpdate({ target: filePdf.id, set: gt });
      so++;
      console.log(`✔ Level ${d.level} – Đảo ${d.so} – ${TEN_PDF[loai]}: ${soTrang} trang, ${Math.round(pdf.length / 1024)} KB`);
    }
  } finally {
    await tb.close();
  }
  console.log(so ? `\nĐã tạo ${so} file. Mở web rồi vào "Kho PDF" để tải.` : "Chưa có nội dung. Chạy npm run caidat trước.");
});
