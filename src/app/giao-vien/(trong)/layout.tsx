import Link from "next/link";
import { hdThoat } from "@/app/hanh-dong";
import { NutAmThanh } from "@/components/am-thanh";

const MUC = [["/giao-vien", "Lớp học"], ["/giao-vien/noi-dung", "Duyệt nội dung"], ["/giao-vien/pdf", "Kho PDF"], ["/giao-vien/xem-thu", "Xem thử câu hỏi"], ["/giao-vien/nhan-vat", "Nhân vật"]] as const;

export default function KhungGiaoVien({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-5 pb-16">
      <header className="flex flex-wrap items-center gap-2 py-3">
        <nav aria-label="Mục quản lý" className="flex flex-wrap gap-2 mr-auto">{MUC.map(([h, t]) => <Link key={h} href={h} className="nut nut-nho">{t}</Link>)}</nav>
        <NutAmThanh />
        <form action={hdThoat}><button className="nut nut-nho">Thoát</button></form>
      </header>
      <main>{children}</main>
    </div>
  );
}
