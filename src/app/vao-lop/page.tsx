import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { hocSinhHienTai } from "@/server/phien";
import { FormVaoLop } from "./form";

export const metadata: Metadata = { title: "Vào lớp" };

export default async function VaoLop() {
  if (await hocSinhHienTai()) redirect("/hoc");
  return <main className="max-w-2xl mx-auto px-4 py-8"><FormVaoLop /></main>;
}
