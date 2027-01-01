import { expect, test, type Page } from "@playwright/test";
import { cauDangHien, d7, datPin, gvVao, hsVao, lam } from "./chung";

test.describe.configure({ mode: "serial" });

const LO = ["dapAn", "giaiThich", "goiY", "loiGiai"];
const giaiThich = d7.test.map((c) => c.giaiThich);

test("nội dung Nháp: học sinh chưa thấy, giáo viên duyệt cả đảo thì thấy", async ({ page, browser }) => {
  await hsVao(page, "An");
  await page.goto("/hoc/1");
  await expect(page.getByText("Thầy cô đang chuẩn bị bài")).toBeVisible();
  await page.goto("/hoc/bai/l1-d7-b1");
  await expect(page.getByText("Soi chưa tìm thấy trang này")).toBeVisible();
  expect((await page.request.get("/api/pdf/l1-d7-phieu")).status()).toBe(403);

  const gv = await (await browser.newContext()).newPage();
  await gvVao(gv);
  await gv.goto("/giao-vien/noi-dung/l1-d7");
  await gv.getByRole("button", { name: "Duyệt cả đảo" }).click();
  await expect(gv.getByText("61/61")).toBeVisible();

  await page.goto("/hoc/1");
  await page.getByRole("link", { name: /An toàn và bảo mật/ }).click();
  await expect(page.getByRole("heading", { name: "Test cuối đảo" })).toBeVisible();
});

test("phân quyền: khách, học sinh, giáo viên", async ({ page, browser, request }) => {
  for (const u of ["/hoc", "/hoc/1", "/hoc/1/l1-d7", "/hoc/bai/l1-d7-b1"]) {
    await page.goto(u);
    await expect(page).toHaveURL(/vao-lop/);
  }
  for (const u of ["", "/noi-dung", "/noi-dung/l1-d7", "/pdf", "/xem-thu", "/nhan-vat"]) {
    await page.goto(`/giao-vien${u}`);
    await expect(page).toHaveURL(/dang-nhap/);
  }
  expect((await request.post("/api/luot", { data: { loai: "test", noiId: "l1-d7" } })).status()).toBe(401);
  for (const f of ["ly-thuyet", "phieu", "dap-an"]) expect((await request.get(`/api/pdf/l1-d7-${f}`)).status()).toBe(401);

  await hsVao(page, "Bình");
  for (const u of ["/giao-vien", "/giao-vien/noi-dung/l1-d7", "/giao-vien/xem-thu", "/giao-vien/pdf"]) {
    await page.goto(u);
    await expect(page).toHaveURL(/dang-nhap/);
  }
  const r = page.request;
  expect((await r.get("/api/pdf/l1-d7-dap-an")).status()).toBe(403);
  expect((await r.get("/api/in/l1-d7-dap-an")).status()).toBe(401);
  for (const u of ["/storage/pdf/l1-d7-dap-an.pdf", "/pdf/l1-d7-dap-an.pdf", "/api/pdf/..%2Fl1-d7-dap-an", "/content/level-1/dao-7.json"]) expect((await r.get(u)).status(), u).toBe(404);
  for (const f of ["ly-thuyet", "phieu"]) {
    const t = await r.get(`/api/pdf/l1-d7-${f}`);
    expect(t.status()).toBe(200);
    expect((await t.body()).subarray(0, 5).toString()).toBe("%PDF-");
  }
  await page.goto("/hoc/2");
  await expect(page).toHaveURL(/\/hoc$/);

  const gv = await (await browser.newContext()).newPage();
  await gvVao(gv);
  expect((await gv.request.get("/api/pdf/l1-d7-dap-an")).status()).toBe(200);
});

test("học một bài rồi luyện tập: sai lần 1 có gợi ý, sai lần 2 hiện đáp án, nhận 10 sao", async ({ page }) => {
  const loi: string[] = [];
  page.on("pageerror", (e) => loi.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") loi.push(m.text()); });
  await hsVao(page, "An");
  await page.goto("/hoc/bai/l1-d7-b1");
  for (let i = 0; i < 6; i++) {
    if (i === 2) await page.getByRole("button", { name: /Chạm để lật/ }).click();
    if (i === 5) {
      await page.getByRole("button", { name: "Gửi mật khẩu để nhận quà" }).click();
      await expect(page.getByText("Quà thật không bao giờ")).toBeVisible();
    }
    await page.getByRole("button", { name: i === 5 ? "Xong bài" : "Tiếp →" }).click();
  }
  await expect(page.getByRole("heading", { name: "Ghi nhớ" })).toBeVisible();
  await page.getByRole("button", { name: "Luyện tập thôi!" }).click();
  await page.waitForURL("**/lam/**");

  const v = page.locator("section.the");
  for (let i = 0; i < 8; i++) {
    const c = await cauDangHien(v, d7.bai[0]!.luyenTap);
    if (i === 0) {
      const html = await page.content();
      for (const k of [...LO, c.giaiThich, c.goiY]) expect(html).not.toContain(k);
      await lam(v, c, false);
      await v.getByRole("button", { name: "Kiểm tra" }).click();
      await expect(v.getByText(/Em còn 1 lần thử/)).toBeVisible();
      await expect(v.getByText("Đáp án đúng:")).toHaveCount(0);
      await page.reload(); // tải lại trang không mất lượt thử
      await expect(v.getByText(/Em còn 1 lần thử/)).toBeVisible();
      await v.getByRole("button", { name: "Kiểm tra lại" }).click();
      await expect(v.getByText("Đáp án đúng:")).toBeVisible();
    } else {
      await lam(v, c);
      await v.getByRole("button", { name: "Kiểm tra" }).click();
      await expect(v.getByText("Đúng rồi!", { exact: true })).toBeVisible();
    }
    await v.getByRole("button", { name: i === 7 ? "Xem kết quả" : /Câu tiếp theo/ }).click();
  }
  await expect(page.getByText("7/8")).toBeVisible();
  await expect(page.getByText("+10 sao")).toBeVisible();
  expect(loi).toEqual([]);
});

async function lamCaTest(page: Page, soSai: number) {
  await page.goto("/hoc/1/l1-d7");
  await page.getByRole("button", { name: /Bắt đầu test|Làm lại test/ }).click();
  await page.waitForURL("**/lam/**");
  const v = page.locator("section.the");
  for (let i = 0; i < 15; i++) {
    await lam(v, await cauDangHien(v, d7.test), i >= soSai);
    if (i < 14) await v.getByRole("button", { name: /Câu sau/ }).click();
  }
}

test("test cuối đảo: không lộ đáp án trước khi nộp, thắng có 100% và thưởng", async ({ page, browser }) => {
  await hsVao(page, "An");
  const goi: string[] = [];
  page.on("response", async (r) => { if (r.url().includes("/api/") || r.url().includes("/lam/")) goi.push(await r.text().catch(() => "")); });
  await lamCaTest(page, 0);
  await expect(page.getByText("✓ Đã lưu")).toBeVisible();

  const id = page.url().split("/").pop()!;
  const tho = await (await page.request.get(`/api/luot/${id}`)).text();
  for (const s of [...goi, tho, await page.content()]) for (const k of [...LO, ...giaiThich]) expect(s).not.toContain(k);

  await page.reload(); // tải lại không mất bài
  await expect(page.getByRole("button", { name: /đã làm/ })).toHaveCount(15);

  const bn = await (await browser.newContext()).newPage();
  await hsVao(bn, "Bình");
  expect((await bn.request.get(`/api/luot/${id}`)).status()).toBe(404);
  expect((await bn.request.post(`/api/luot/${id}/nop`)).status()).toBe(404);

  await page.getByRole("button", { name: "Nộp bài" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Nộp bài" }).click();
  await expect(page.getByText("Tuyệt đối! 100%!")).toBeVisible();
  await expect(page.getByText("+30 sao")).toBeVisible();
  await expect(page.getByText("Đáp án đúng:").first()).toBeAttached();
});

test("test chưa đạt: động viên, hiện lại câu sai", async ({ page }) => {
  await hsVao(page, "Bình");
  await lamCaTest(page, 15);
  await page.getByRole("button", { name: "Nộp bài" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Nộp bài" }).click();
  await expect(page.getByText("Em đã rất cố gắng!")).toBeVisible();
  await expect(page.getByText("0%", { exact: true })).toBeVisible();
  await expect(page.getByText("Em trả lời:").first()).toBeVisible();
});

test("kéo–thả bằng chuột và làm bằng bàn phím", async ({ page }) => {
  await gvVao(page);
  await page.goto("/giao-vien/xem-thu");
  await expect(page.locator("[data-dang]")).toHaveCount(8);

  const pl = page.locator('[data-dang="phan-loai"]');
  const c = await cauDangHien(pl, [...d7.bai.flatMap((b) => b.luyenTap), ...d7.test]);
  if (c.dang !== "phan-loai") throw new Error("sai dạng");
  for (const t of c.the) {
    const the = pl.locator(`[data-the="${t.chu}"]`);
    await the.scrollIntoViewIfNeeded();
    const a = (await the.boundingBox())!;
    const b = (await pl.locator("[data-o]").nth(t.nhom + 1).boundingBox())!;
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await page.mouse.down();
    await page.mouse.move(a.x + 40, a.y + 30, { steps: 3 });
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(80); // dnd-kit bỏ qua cú bấm trong 50ms ngay sau khi thả
  }
  await pl.getByRole("button", { name: "Kiểm tra" }).click();
  await expect(pl.getByText("Đúng rồi!")).toBeVisible();

  const sx = page.locator('[data-dang="sap-xep"]');
  const s = await cauDangHien(sx, [...d7.bai.flatMap((b) => b.luyenTap), ...d7.test]);
  if (s.dang !== "sap-xep") throw new Error("sai dạng");
  for (const [i, b] of s.buoc.entries()) {
    await sx.locator(`[data-the="${b}"]`).focus();
    await page.keyboard.press("Enter");
    await sx.getByRole("button", { name: `Đặt vào đây ${i + 1}` }).focus();
    await page.keyboard.press("Enter");
  }
  await sx.getByRole("button", { name: "Kiểm tra" }).focus();
  await page.keyboard.press("Enter");
  await expect(sx.getByText("Đúng rồi!")).toBeVisible();
});

test("PIN sai báo lỗi nhẹ nhàng; đặt lại PIN làm phiên cũ hết hiệu lực", async ({ page, browser }) => {
  await hsVao(page, "Chi");
  const pin = await datPin(browser, "Chi");
  await page.goto("/hoc");
  await expect(page).toHaveURL(/vao-lop/);
  await page.getByLabel("Mã lớp").fill("TEST5A");
  await page.getByRole("button", { name: "Tiếp tục" }).click();
  await page.getByRole("button", { name: "Chi" }).click();
  await page.getByLabel("Mã PIN 4 số").fill(pin === "0001" ? "0002" : "0001");
  await expect(page.getByText("Mã PIN chưa đúng")).toBeVisible();
  await page.getByLabel("Mã PIN 4 số").fill(pin);
  await page.waitForURL("**/hoc");
});
