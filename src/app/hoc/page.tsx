import Link from "next/link";
import { AnhNhanVat, BanDongHanh } from "@/components/nhan-vat";
import { timNhanVat } from "@/lib/nhan-vat";
import { canHocSinh } from "@/server/phien";
import { ChonAvatar } from "./chon-avatar";

const LEVEL = [
  { so: 1, ten: "Khám phá", nv: "bip", mau: "bg-mint-nhat border-mint" },
  { so: 2, ten: "Thực hành", nv: "muc", mau: "bg-hong-nhat border-hong" },
  { so: 3, ten: "Nâng cao", nv: "soi", mau: "bg-tim-nhat border-tim" },
];

export default async function ChonLevel() {
  const hs = await canHocSinh();
  const ds = timNhanVat(hs.avatar).loiThoai.chao;
  const hat = hs.ten.length + new Date().getUTCDate();
  return (
    <div className="grid gap-6">
      <BanDongHanh id={hs.avatar} loi={ds[hat % ds.length]!} hat={hat} />
      <h1 className="text-3xl text-center">Hôm nay em muốn đi đâu?</h1>
      <div className="grid sm:grid-cols-3 gap-4">
        {LEVEL.map((l) => {
          const mo = hs.lop.levelMo.includes(l.so);
          const ruot = <>
            <AnhNhanVat id={l.nv} tinh={!mo} className={`w-32 mx-auto ${mo ? "" : "grayscale opacity-50"}`} />
            <span className="block text-sm mt-2">Level {l.so}</span>
            <span className="block text-2xl font-black">{l.ten}</span>
            <span className={`mt-4 ${mo ? "nut nut-chinh" : "nhan bg-white border-2 border-vien min-h-11"}`}>{mo ? "Vào chơi" : "🔒 Thầy cô chưa mở"}</span>
          </>;
          return mo
            ? <Link key={l.so} href={`/hoc/${l.so}`} className={`the ${l.mau} p-5 text-center transition-transform hover:-translate-y-1`}>{ruot}</Link>
            : <div key={l.so} className="the p-5 text-center">{ruot}</div>;
        })}
      </div>
      <ChonAvatar dang={hs.avatar} />
    </div>
  );
}
