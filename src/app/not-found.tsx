import Link from "next/link";
import { AnhNhanVat } from "@/components/nhan-vat";

export default function KhongThay() {
  return (
    <main className="min-h-dvh grid place-content-center justify-items-center gap-4 text-center p-6">
      <AnhNhanVat id="soi" tt="goi-y" className="w-44" />
      <h1 className="text-3xl">Soi chưa tìm thấy trang này</h1>
      <Link href="/hoc" className="nut nut-chinh">Về trang học</Link>
    </main>
  );
}
