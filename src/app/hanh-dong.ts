"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { laNhanVat } from "@/lib/nhan-vat";
import { layDb } from "@/server/db";
import { hocSinh } from "@/server/db/schema";
import { taoPin } from "@/server/ma-hoa";
import { doiTrangThai, doiTrangThaiCaDao, type LoaiMuc } from "@/server/noi-dung";
import { canGiaoVien, canHocSinh, datCookie, diaChiIp, thoat } from "@/server/phien";
import { dangNhapGiaoVien, dangNhapHocSinh, datLaiPin, timLop } from "@/server/xac-thuc";

/* Tham số của server action đến từ trình duyệt nên luôn kiểm tra lại kiểu. */
const chu = (x: unknown) => (typeof x === "string" ? x : "");

export async function hdTimLop(ma: string) {
  return timLop(chu(ma).slice(0, 20), await diaChiIp());
}

export async function hdVaoLop(maLop: string, hocSinhId: string, pin: string): Promise<{ loi: string }> {
  const r = await dangNhapHocSinh(chu(maLop), chu(hocSinhId), chu(pin), await diaChiIp());
  if (!r.ok) return { loi: r.loi };
  await datCookie(r.ma, "hoc-sinh");
  redirect("/hoc");
}

export async function hdGiaoVienVao(_: unknown, f: FormData): Promise<{ loi: string }> {
  const r = await dangNhapGiaoVien(chu(f.get("email")), chu(f.get("matKhau")), await diaChiIp());
  if (!r.ok) return { loi: r.loi };
  await datCookie(r.ma, "giao-vien");
  redirect("/giao-vien");
}

export async function hdThoat() {
  await thoat();
  redirect("/");
}

export async function hdDoiAvatar(id: string) {
  const hs = await canHocSinh();
  if (!laNhanVat(chu(id))) return;
  const db = await layDb();
  await db.update(hocSinh).set({ avatar: id }).where(eq(hocSinh.id, hs.id));
  revalidatePath("/hoc", "layout");
}

export async function hdDuyet(f: FormData) {
  await canGiaoVien();
  const loai = chu(f.get("loai"));
  const trangThai = f.get("trangThai") === "da-duyet" ? "da-duyet" : "nhap";
  const daoId = chu(f.get("daoId"));
  if (loai === "dao") await doiTrangThaiCaDao(daoId, trangThai);
  else if (loai === "bai-va-cau") {
    await doiTrangThai("bai", [chu(f.get("bai"))], trangThai);
    await doiTrangThai("cau", f.getAll("id").map(chu), trangThai);
  } else if (["bai", "cau", "phieu"].includes(loai)) await doiTrangThai(loai as LoaiMuc, f.getAll("id").map(chu), trangThai);
  revalidatePath("/giao-vien", "layout");
}

export async function hdDatLaiPin(_: unknown, f: FormData): Promise<{ pin?: string; loi?: string }> {
  const gv = await canGiaoVien();
  const pin = taoPin();
  return (await datLaiPin(gv.id, chu(f.get("id")), pin)) ? { pin } : { loi: "Không tìm thấy học sinh này." };
}
