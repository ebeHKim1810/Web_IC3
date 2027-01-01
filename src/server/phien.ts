import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { docPhien, HAN_PHIEN, layGiaoVien, layHocSinh, xoaPhien } from "./xac-thuc";

const COOKIE = "ic3_phien";

export async function datCookie(ma: string, vaiTro: keyof typeof HAN_PHIEN) {
  const https = (await headers()).get("x-forwarded-proto")?.startsWith("https") ?? false;
  (await cookies()).set(COOKIE, ma, {
    httpOnly: true, sameSite: "lax", secure: https || !!process.env.VERCEL, path: "/", maxAge: HAN_PHIEN[vaiTro] / 1000,
  });
}

export async function thoat() {
  const c = await cookies();
  const ma = c.get(COOKIE)?.value;
  if (ma) await xoaPhien(ma);
  c.delete(COOKIE);
}

const phienHienTai = cache(async () => docPhien((await cookies()).get(COOKIE)?.value));

export const hocSinhHienTai = cache(async () => {
  const p = await phienHienTai();
  return p?.vaiTro === "hoc-sinh" ? layHocSinh(p.nguoiId) : null;
});
export const giaoVienHienTai = cache(async () => {
  const p = await phienHienTai();
  return p?.vaiTro === "giao-vien" ? layGiaoVien(p.nguoiId) : null;
});

/** Gọi ở ĐẦU mỗi trang. Không dựa vào layout vì layout không chạy lại khi chuyển trang. */
export async function canHocSinh() {
  return (await hocSinhHienTai()) ?? redirect("/vao-lop");
}
export async function canGiaoVien() {
  return (await giaoVienHienTai()) ?? redirect("/giao-vien/dang-nhap");
}

export async function diaChiIp() {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "khong-ro";
}
