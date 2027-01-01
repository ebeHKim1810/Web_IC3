"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AnhNhanVat } from "@/components/nhan-vat";
import { hdGiaoVienVao } from "../../hanh-dong";

export function FormGiaoVien() {
  const [kq, gui, cho] = useActionState(hdGiaoVienVao, null);
  return (
    <form action={gui} className="the p-6 sm:p-8 grid gap-4">
      <AnhNhanVat id="soi" tinh className="w-28 mx-auto" />
      <h1 className="text-2xl text-center">Khu vực thầy cô</h1>
      <label className="grid gap-1">Email<input name="email" type="email" required autoComplete="username" className="o-nhap" /></label>
      <label className="grid gap-1">Mật khẩu<input name="matKhau" type="password" required autoComplete="current-password" className="o-nhap" /></label>
      {kq?.loi ? <p role="alert" className="rounded-2xl bg-hong-nhat p-3 text-hong-dam font-extrabold">{kq.loi}</p> : null}
      <button className="nut nut-chinh" disabled={cho}>{cho ? "Đang vào…" : "Đăng nhập"}</button>
      <Link href="/" className="min-h-12 grid place-items-center underline underline-offset-4">Về trang đầu</Link>
    </form>
  );
}
