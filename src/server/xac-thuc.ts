import { and, asc, eq, gt, lt } from "drizzle-orm";
import { layDb } from "./db";
import { giaoVien, hocSinh, lop, phien } from "./db/schema";
import { demLan, LOI_QUA_NHIEU, traLuot, xoaDem } from "./gioi-han";
import { bam, khop, maNgauNhien, sha256 } from "./ma-hoa";

const GIO = 60 * 60 * 1000;
export const HAN_PHIEN = { "hoc-sinh": 8 * GIO, "giao-vien": 12 * GIO } as const;
type VaiTro = keyof typeof HAN_PHIEN;
export type KetQua<T> = ({ ok: true } & T) | { ok: false; loi: string };

export type HocSinh = Omit<typeof hocSinh.$inferSelect, "pinHash"> & { lop: typeof lop.$inferSelect };
export type GiaoVien = { id: string; ten: string; email: string };

async function taoPhien(vaiTro: VaiTro, nguoiId: string) {
  const db = await layDb();
  const ma = maNgauNhien();
  await db.delete(phien).where(lt(phien.hetHan, new Date()));
  await db.insert(phien).values({ id: sha256(ma), vaiTro, nguoiId, hetHan: new Date(Date.now() + HAN_PHIEN[vaiTro]) });
  return ma;
}

export async function timLop(maLop: string, ip: string): Promise<KetQua<{ lop: { ma: string; ten: string }; hocSinh: { id: string; ten: string; avatar: string }[] }>> {
  const khoaIp = `lop-ip:${ip}`;
  if (!(await demLan(khoaIp, 40))) return { ok: false, loi: LOI_QUA_NHIEU };
  const db = await layDb();
  const l = await db.query.lop.findFirst({ where: eq(lop.ma, maLop.trim().toUpperCase()) });
  if (!l) return { ok: false, loi: "Chưa tìm thấy lớp này. Em xem lại mã nhé!" };
  await traLuot(khoaIp);
  const ds = await db.select({ id: hocSinh.id, ten: hocSinh.ten, avatar: hocSinh.avatar })
    .from(hocSinh).where(eq(hocSinh.lopId, l.id)).orderBy(asc(hocSinh.ten));
  return { ok: true, lop: { ma: l.ma, ten: l.ten }, hocSinh: ds };
}

const LA_UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const laUuid = (s: string) => LA_UUID.test(s);

export async function dangNhapHocSinh(maLop: string, hocSinhId: string, pin: string, ip: string): Promise<KetQua<{ ma: string }>> {
  const sai = { ok: false as const, loi: "Mã PIN chưa đúng. Em thử lại nhé!" };
  if (!laUuid(hocSinhId) || !/^\d{4}$/.test(pin)) return sai;
  const khoaHs = `hs:${hocSinhId}`;
  const khoaIp = `hs-ip:${ip}`;
  const [okHs, okIp] = [await demLan(khoaHs, 5), await demLan(khoaIp, 60)];
  if (!okHs || !okIp) return { ok: false, loi: LOI_QUA_NHIEU };
  const db = await layDb();
  const [hs] = await db.select({ id: hocSinh.id, pinHash: hocSinh.pinHash }).from(hocSinh)
    .innerJoin(lop, eq(lop.id, hocSinh.lopId))
    .where(and(eq(hocSinh.id, hocSinhId), eq(lop.ma, maLop.trim().toUpperCase())));
  if (!hs || !(await khop(pin, hs.pinHash))) return sai;
  await xoaDem(khoaHs);
  await traLuot(khoaIp);
  return { ok: true, ma: await taoPhien("hoc-sinh", hs.id) };
}

let hashGia: Promise<string> | undefined;

export async function dangNhapGiaoVien(email: string, matKhau: string, ip: string): Promise<KetQua<{ ma: string }>> {
  const e = email.trim().toLowerCase();
  const khoaGv = `gv:${sha256(e)}`;
  const khoaIp = `gv-ip:${ip}`;
  const [okGv, okIp] = [await demLan(khoaGv, 8), await demLan(khoaIp, 30)];
  if (!okGv || !okIp) return { ok: false, loi: "Nhập sai quá nhiều lần. Vui lòng thử lại sau 15 phút." };
  const db = await layDb();
  const gv = await db.query.giaoVien.findFirst({ where: eq(giaoVien.email, e) });
  // Email không tồn tại vẫn băm một lần, để thời gian trả lời không tiết lộ email nào có thật.
  hashGia ??= bam("khong-ai-dung");
  const dung = await khop(matKhau.slice(0, 200), gv?.matKhauHash ?? (await hashGia));
  if (!gv || !dung) return { ok: false, loi: "Email hoặc mật khẩu chưa đúng." };
  await xoaDem(khoaGv);
  await traLuot(khoaIp);
  return { ok: true, ma: await taoPhien("giao-vien", gv.id) };
}

export async function docPhien(ma: string | undefined): Promise<{ vaiTro: VaiTro; nguoiId: string } | null> {
  if (!ma) return null;
  const db = await layDb();
  const [p] = await db.select({ vaiTro: phien.vaiTro, nguoiId: phien.nguoiId }).from(phien)
    .where(and(eq(phien.id, sha256(ma)), gt(phien.hetHan, new Date())));
  return p ?? null;
}

export async function xoaPhien(ma: string) {
  const db = await layDb();
  await db.delete(phien).where(eq(phien.id, sha256(ma)));
}

export async function layHocSinh(id: string): Promise<HocSinh | null> {
  const db = await layDb();
  const [d] = await db.select().from(hocSinh).innerJoin(lop, eq(lop.id, hocSinh.lopId)).where(eq(hocSinh.id, id));
  if (!d) return null;
  const { pinHash: _, ...hs } = d.hoc_sinh;
  void _;
  return { ...hs, lop: d.lop };
}

export async function layGiaoVien(id: string): Promise<GiaoVien | null> {
  const db = await layDb();
  const [g] = await db.select({ id: giaoVien.id, ten: giaoVien.ten, email: giaoVien.email }).from(giaoVien).where(eq(giaoVien.id, id));
  return g ?? null;
}

/** Đặt PIN mới và thoát mọi phiên cũ của học sinh. Chỉ giáo viên của lớp đó làm được. */
export async function datLaiPin(giaoVienId: string, hocSinhId: string, pin: string): Promise<boolean> {
  if (!laUuid(hocSinhId)) return false;
  const db = await layDb();
  const [hs] = await db.select({ id: hocSinh.id }).from(hocSinh).innerJoin(lop, eq(lop.id, hocSinh.lopId))
    .where(and(eq(hocSinh.id, hocSinhId), eq(lop.giaoVienId, giaoVienId)));
  if (!hs) return false;
  await db.update(hocSinh).set({ pinHash: await bam(pin) }).where(eq(hocSinh.id, hs.id));
  await db.delete(phien).where(eq(phien.nguoiId, hs.id));
  await xoaDem(`hs:${hs.id}`);
  return true;
}
