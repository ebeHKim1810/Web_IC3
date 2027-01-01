import { and, eq } from "drizzle-orm";
import { layDb } from "../src/server/db";
import { giaoVien, hocSinh, lop } from "../src/server/db/schema";
import { bam } from "../src/server/ma-hoa";
import { napNoiDung } from "../src/server/noi-dung";
import { canBien } from "./chung";

export async function seed() {
  const d = await napNoiDung();
  console.log(`✔ Nội dung: thêm ${d.them}, cập nhật ${d.sua}, giữ nguyên ${d.giu}. Mục mới hoặc vừa cập nhật ở trạng thái Nháp.`);
}

/** Tạo giáo viên đầu tiên. Đã có thì đặt lại mật khẩu theo .env.local. */
export async function taoGiaoVien() {
  const email = canBien("ADMIN_EMAIL").trim().toLowerCase();
  const mk = canBien("ADMIN_PASSWORD");
  if (mk.length < 10) throw new Error("ADMIN_PASSWORD cần ít nhất 10 ký tự.");
  const db = await layDb();
  const gt = { email, ten: process.env.ADMIN_TEN || "Thầy cô", matKhauHash: await bam(mk) };
  const [g] = await db.insert(giaoVien).values(gt).onConflictDoUpdate({ target: giaoVien.email, set: { matKhauHash: gt.matKhauHash, ten: gt.ten } }).returning();
  console.log(`✔ Tài khoản giáo viên: ${email}`);
  return g!.id;
}

export async function demo(giaoVienId: string) {
  const db = await layDb();
  const ma = canBien("DEMO_MA_LOP").toUpperCase();
  await db.insert(lop).values({ giaoVienId, ten: "Lớp 5A (demo)", ma }).onConflictDoNothing();
  const l = (await db.query.lop.findFirst({ where: eq(lop.ma, ma) }))!;
  for (const [ten, avatar, bien] of [["An", "bip", "DEMO_PIN_AN"], ["Bình", "bo", "DEMO_PIN_BINH"], ["Chi", "bong", "DEMO_PIN_CHI"]] as const) {
    const pin = canBien(bien);
    if (!/^\d{4}$/.test(pin)) throw new Error(`${bien} phải gồm đúng 4 chữ số.`);
    const co = await db.query.hocSinh.findFirst({ where: and(eq(hocSinh.lopId, l.id), eq(hocSinh.ten, ten)) });
    if (!co) await db.insert(hocSinh).values({ lopId: l.id, ten, avatar, pinHash: await bam(pin) });
  }
  console.log(`✔ Lớp demo: ${l.ten}, mã lớp ${ma}, 3 học sinh`);
}
