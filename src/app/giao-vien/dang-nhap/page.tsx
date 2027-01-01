import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { giaoVienHienTai } from "@/server/phien";
import { FormGiaoVien } from "./form";

export const metadata: Metadata = { title: "Thầy cô đăng nhập" };

export default async function DangNhap() {
  if (await giaoVienHienTai()) redirect("/giao-vien");
  return <main className="max-w-md mx-auto px-4 py-10"><FormGiaoVien /></main>;
}
