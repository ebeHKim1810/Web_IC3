import Link from "next/link";
import { hdThoat } from "@/app/hanh-dong";
import { tongSao } from "@/server/hoc";
import { hocSinhHienTai } from "@/server/phien";
import { NutAmThanh } from "./am-thanh";
import { Sao } from "./hieu-ung";
import { AnhNhanVat } from "./nhan-vat";

export async function KhungHocSinh({ children }: { children: React.ReactNode }) {
  const hs = await hocSinhHienTai();
  const sao = hs ? await tongSao(hs.id) : 0;
  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-5 pb-16">
      <header className="flex items-center gap-2 sm:gap-3 py-3">
        <Link href="/hoc" className="flex items-center gap-2 min-h-12 font-black text-lg mr-auto min-w-0"><AnhNhanVat id={hs?.avatar ?? "bip"} tinh className="w-12" /><span className="truncate">{hs?.ten}</span></Link>
        <span className="nhan bg-vang !text-base min-h-10" aria-label={`Em có ${sao} sao`}><Sao className="size-6" />{sao}</span>
        <NutAmThanh />
        <form action={hdThoat}><button className="nut nut-nho">Thoát</button></form>
      </header>
      <main>{children}</main>
    </div>
  );
}
