import { mkdirSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { cauDangHien, d7, datPin, gvVao, hsVao, khongTran, lam } from "./chung";

/** Chạy sau luong-chinh (nội dung đã duyệt). Chụp màn hình vào .tmp/anh để xem bằng mắt. */
const ANH = ".tmp/anh";
mkdirSync(ANH, { recursive: true });

for (const [ten, width, height, hs] of [["may-tinh", 1366, 768, "An"], ["dien-thoai", 390, 844, "Bình"], ["nho", 360, 640, "Chi"]] as const) {
  test(`hiển thị ${width}×${height}`, async ({ browser }) => {
    const pin = hs === "Chi" ? await datPin(browser, hs) : undefined;
    const c = await browser.newContext({ viewport: { width, height }, hasTouch: width < 500, isMobile: width < 500, reducedMotion: "reduce" });
    const p = await c.newPage();
    const chup = async (t: string) => {
      await p.waitForLoadState("networkidle");
      await khongTran(p);
      if (ten !== "nho") await p.screenshot({ path: `${ANH}/${ten}-${t}.png`, fullPage: true });
    };
    await p.goto("/"); await chup("01-trang-chu");
    await p.goto("/vao-lop");
    await p.getByLabel("Mã lớp").fill("TEST5A");
    await p.getByRole("button", { name: "Tiếp tục" }).click();
    await p.getByRole("button", { name: hs }).waitFor(); await chup("02-chon-ten");
    await p.getByRole("button", { name: hs }).click(); await chup("03-pin");
    await hsVao(p, hs, pin); await chup("04-level");
    await p.goto("/hoc/1"); await chup("05-ban-do");
    await p.goto("/hoc/1/l1-d7"); await chup("06-dao");
    await p.goto("/hoc/bai/l1-d7-b2");
    for (let i = 0; i < 6; i++) {
      if (i === 1) await p.getByRole("button", { name: "Chữ số" }).click();
      await chup(`07-the-${i + 1}`);
      await p.getByRole("button", { name: i === 5 ? "Xong bài" : "Tiếp →" }).click();
    }
    await chup("08-ghi-nho");
    await p.getByRole("button", { name: "Luyện tập thôi!" }).click();
    await p.waitForURL("**/lam/**");
    const v = p.locator("section.the");
    for (let i = 0; i < 8; i++) {
      const cau = await cauDangHien(v, d7.bai[1]!.luyenTap);
      await chup(`09-${cau.dang}-${i}`);
      await lam(v, cau, i % 3 !== 0);
      await v.getByRole("button", { name: "Kiểm tra" }).click();
      if (i % 3 === 0) {
        await v.getByText(/Em còn 1 lần thử/).waitFor();
        await chup(`09-${cau.dang}-${i}-goi-y`);
        await v.getByRole("button", { name: "Kiểm tra lại" }).click();
      }
      await v.getByRole("button", { name: /Câu tiếp theo|Xem kết quả/ }).waitFor();
      await chup(`09-${cau.dang}-${i}-xong`);
      await v.getByRole("button", { name: /Câu tiếp theo|Xem kết quả/ }).click();
    }
    await chup("10-ket-qua-luyen");
    await p.goto("/hoc/1/l1-d7");
    await p.getByRole("button", { name: /test/ }).click();
    await p.waitForURL("**/lam/**");
    await lam(v, await cauDangHien(v, d7.test)); await chup("11-test");
    await p.getByRole("button", { name: "Nộp bài" }).click(); await chup("12-hoi-nop");
    await p.getByRole("dialog").getByRole("button", { name: "Nộp bài" }).click();
    await p.getByText("Em đã rất cố gắng!").waitFor(); await chup("13-chua-dat");
    await c.clearCookies();
    await gvVao(p); await chup("20-gv-lop");
    await p.goto("/giao-vien/noi-dung"); await chup("21-gv-ds");
    await p.goto("/giao-vien/noi-dung/l1-d7");
    await p.getByText("Bài 1. Virus").click(); await chup("22-gv-duyet");
    await p.goto("/giao-vien/pdf"); await chup("23-gv-pdf");
    await p.goto("/giao-vien/xem-thu"); await chup("24-gv-xem-thu");
    await p.goto("/giao-vien/nhan-vat"); await chup("25-gv-nhan-vat");
    expect(await p.locator("img").evaluateAll((ds) => ds.filter((i) => !(i as HTMLImageElement).naturalWidth).length)).toBe(0);
  });
}
