import { readFileSync } from "node:fs";
import { expect, type Browser, type Locator, type Page } from "@playwright/test";
import type { CauGoc, DaoGoc } from "../../src/lib/noi-dung/schema";
import { ENV_E2E } from "../../playwright.config";

export const d7 = JSON.parse(readFileSync("content/level-1/dao-7.json", "utf8")) as DaoGoc;

export type Ten = "An" | "Bình" | "Chi";

export async function hsVao(page: Page, ten: Ten, pinMoi?: string) {
  await page.goto("/vao-lop");
  await page.getByLabel("Mã lớp").fill(ENV_E2E.DEMO_MA_LOP.toLowerCase());
  await page.getByRole("button", { name: "Tiếp tục" }).click();
  await page.getByRole("button", { name: ten }).click();
  const pin = pinMoi ?? { An: ENV_E2E.DEMO_PIN_AN, Bình: ENV_E2E.DEMO_PIN_BINH, Chi: ENV_E2E.DEMO_PIN_CHI }[ten];
  for (const s of pin) await page.getByRole("button", { name: `Số ${s}`, exact: true }).click();
  await page.waitForURL("**/hoc");
}
export async function gvVao(page: Page) {
  await page.goto("/giao-vien");
  await page.getByLabel("Email").fill(ENV_E2E.ADMIN_EMAIL);
  await page.getByLabel("Mật khẩu").fill(ENV_E2E.ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  await page.waitForURL("**/giao-vien");
}

/** Giáo viên đặt lại PIN trên web, trả về PIN mới. */
export async function datPin(browser: Browser, ten: Ten) {
  const gv = await (await browser.newContext()).newPage();
  await gvVao(gv);
  gv.on("dialog", (d) => d.accept());
  await gv.locator("li", { hasText: ten }).getByRole("button", { name: "Đặt lại PIN" }).click();
  await expect(gv.getByText("PIN mới:")).toBeVisible();
  const pin = (await gv.getByRole("status").innerText()).match(/\d{4}/)![0];
  await gv.context().close();
  return pin;
}

const the = (v: Locator, chu: string) => v.locator(`[data-the="${chu.replaceAll('"', '\\"')}"]`);

/** Tìm câu gốc đang hiện trên màn hình dựa vào đề và các lựa chọn. */
export async function cauDangHien(v: Locator, ds: CauGoc[]): Promise<CauGoc> {
  const de = (await v.getByRole("heading").first().innerText()).trim();
  const ung = ds.filter((c) => c.de === de);
  if (ung.length === 1) return ung[0]!;
  const chu = await v.innerText();
  return ung.find((c) => c.dang === "dung-sai" ? c.nhanDinh.every((n) => chu.includes(n.chu)) : c.dang === "phan-loai" ? c.the.every((n) => chu.includes(n.chu)) : false)!;
}

/** Trả lời bằng giao diện thật: chỉ chạm, không kéo. */
export async function lam(v: Locator, c: CauGoc, dung = true) {
  const k = dung ? 0 : 1;
  switch (c.dang) {
    case "chon-mot":
      return v.getByRole("radio", { name: c.luaChon[(c.dapAn + k) % c.luaChon.length]!.chu, exact: true }).click();
    case "chon-nhieu": {
      const ds = dung ? c.dapAn : [...c.dapAn.slice(1), c.luaChon.findIndex((_, i) => !c.dapAn.includes(i))];
      for (const o of await v.getByRole("checkbox", { checked: true }).all()) await o.click();
      for (const i of ds) await v.getByRole("checkbox", { name: c.luaChon[i]!.chu, exact: true }).click();
      return;
    }
    case "dung-sai":
      for (const [i, n] of c.nhanDinh.entries()) {
        const d = i === 0 && !dung ? !n.dung : n.dung;
        await v.getByRole("radiogroup", { name: n.chu }).getByRole("radio", { name: c.kieu === "co-khong" ? (d ? "Có" : "Không") : d ? "Đúng" : "Sai", exact: true }).click();
      }
      return;
    case "nhap":
      return v.getByRole("textbox").fill(dung ? c.chapNhan[0]!.toUpperCase() + " " : "không biết");
    case "bam-vung":
      return v.getByRole("button", { name: c.vung[(c.dapAn + k) % c.vung.length]!.nhan, exact: true }).click();
    case "phan-loai":
      for (const [i, t] of c.the.entries()) {
        await the(v, t.chu).click();
        await v.getByRole("button", { name: `Đặt vào đây ${c.nhom[i === 0 && !dung ? (t.nhom + 1) % c.nhom.length : t.nhom]}`, exact: true }).click();
      }
      return;
    case "sap-xep":
    case "noi-cap": {
      const cap = c.dang === "sap-xep" ? c.buoc.map((b, i) => [String(i + 1), b]) : c.cap.map((x) => [x.trai, x.phai]);
      for (const [i, [o]] of cap.entries()) {
        await the(v, cap[(i + k) % cap.length]![1]!).click();
        await v.getByRole("button", { name: new RegExp(`^(Đặt vào đây|Đổi) ${o!.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`) }).click();
      }
    }
  }
}

/** Trang không được tràn ngang trên điện thoại. */
export async function khongTran(page: Page) {
  const t = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(t, page.url()).toBeLessThanOrEqual(0);
}
