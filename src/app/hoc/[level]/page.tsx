import Link from "next/link";
import { notFound } from "next/navigation";
import { AnhNhanVat } from "@/components/nhan-vat";
import { ThanhTien } from "@/components/hieu-ung";
import { banDo } from "@/server/hoc";
import { canHocSinh } from "@/server/phien";
import { hoacVe } from "@/server/trang";

const NHAN = { "sap-co": "Sắp có", tat: "Tạm đóng", khoa: "🔒 Chưa mở", mo: "" } as const;

export default async function BanDo({ params }: PageProps<"/hoc/[level]">) {
  const hs = await canHocSinh();
  const { level } = await params;
  if (!/^[123]$/.test(level)) notFound();
  const { dao, thiThu } = await hoacVe(banDo(hs, Number(level)), "/hoc");
  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <Link href="/hoc" className="nut nut-nho" aria-label="Đổi Level">← Level</Link>
        <h1 className="text-2xl sm:text-3xl">Bản đồ Level {level}</h1>
      </div>
      <ol className="grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-6 rounded-[2.5rem] border-3 border-white p-3 sm:p-6 bg-[linear-gradient(160deg,#cfeafc,#d8f3ea_60%,#e5dcfb)]">
        {dao.map((d, i) => {
          const mo = d.trangThai === "mo";
          const ruot = <>
            <span className={`relative block noi ${mo ? "" : "grayscale-[.7] opacity-70"}`} style={{ animationDelay: `${i * -0.5}s` }}>
              <img src={`/hinh/dao-${d.so}.svg`} alt="" className="w-full" />
              <AnhNhanVat id={d.nhanVat} tinh={!mo} className="absolute w-[36%] right-[2%] bottom-[14%]" />
            </span>
            <span className="block text-center">
              <span className="block text-sm">Đảo {d.so}</span>
              <span className="block font-black leading-tight min-h-[2.6em]">{d.ten}</span>
              {mo ? <><ThanhTien phanTram={d.phanTram} nhan={`Hoàn thành ${d.phanTram}%`} /><span className="text-sm">{d.phanTram}%</span></> : <span className="nhan bg-white">{NHAN[d.trangThai]}</span>}
            </span>
          </>;
          return <li key={d.id} className={i % 2 ? "md:translate-y-5" : ""}>{mo ? <Link href={`/hoc/${level}/${d.id}`} className="block rounded-3xl p-1 transition-transform hover:scale-105">{ruot}</Link> : <div className="p-1">{ruot}</div>}</li>;
        })}
        <li className="md:translate-y-5">
          <div className="p-1">
            <span className="relative block grayscale-[.7] opacity-70"><img src="/hinh/dao-thi.svg" alt="" className="w-full" /><AnhNhanVat id="bong" tinh className="absolute w-[36%] right-[2%] bottom-[14%]" /></span>
            <span className="block text-center"><span className="block text-sm">Về đích</span><span className="block font-black leading-tight min-h-[2.6em]">Đảo Thi thử</span><span className="nhan bg-white">{thiThu ? "Sắp có" : "🔒 Xong 7 đảo nhé"}</span></span>
          </div>
        </li>
      </ol>
      {dao.every((d) => d.trangThai !== "mo") ? <p className="the p-5 mt-5 text-center font-extrabold">Thầy cô đang chuẩn bị bài. Em quay lại sau nhé!</p> : null}
    </div>
  );
}
