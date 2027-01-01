import Link from "next/link";
import { notFound } from "next/navigation";
import { Dau, ThanhTien } from "@/components/hieu-ung";
import { NhanVatNoi } from "@/components/nhan-vat";
import { NutBatDau } from "@/components/nut-bat-dau";
import { trangDao } from "@/server/hoc";
import { hocSinhTaiDuoc, TEN_PDF, trangThaiPdf } from "@/server/noi-dung";
import { canHocSinh } from "@/server/phien";
import { hoacVe } from "@/server/trang";

export default async function TrangDao({ params }: PageProps<"/hoc/[level]/[dao]">) {
  const hs = await canHocSinh();
  const { level, dao: id } = await params;
  const { dao, bai, test } = await hoacVe(trangDao(hs, id), `/hoc/${level}`);
  if (String(dao.level) !== level) notFound();
  const pdf = (await trangThaiPdf(id)).filter(hocSinhTaiDuoc);
  const ke = bai.find((b) => !b.xong);
  return (
    <div className="grid gap-5">
      <div className="flex items-center gap-3">
        <Link href={`/hoc/${level}`} className="nut nut-nho" aria-label="Về bản đồ">← Bản đồ</Link>
        <h1 className="text-2xl sm:text-3xl">{dao.ten}</h1>
      </div>
      <NhanVatNoi id={dao.nhanVat} tt={dao.phanTram === 100 ? "vui" : "chao"} hat={bai.filter((b) => b.xong).length} />
      <div className="flex items-center gap-3"><div className="flex-1"><ThanhTien phanTram={dao.phanTram} nhan="Hoàn thành đảo" /></div><b>{dao.phanTram}%</b></div>
      <ol className="grid sm:grid-cols-2 gap-4">
        {bai.map((b, i) => (
          <li key={b.id} className={`the p-4 flex gap-4 items-center ${b.xong ? "!bg-mint-nhat !border-mint" : b === ke ? "!border-hong ring-4 ring-hong-nhat" : ""}`}>
            <img src={`/hinh/${b.hinh}.svg`} alt="" className="w-28 rounded-2xl shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-nhat flex items-center gap-1">Bài {i + 1}{b.xong ? <><Dau dung className="size-5" /><span>Đã xong</span></> : null}</p>
              <h2 className="text-lg leading-tight mb-3">{b.ten}</h2>
              <div className="flex flex-wrap gap-2">
                <Link href={`/hoc/bai/${b.id}`} className={`nut nut-nho ${b.xemXong ? "" : "nut-chinh"}`}>{b.xemXong ? "Học lại" : "Học"}</Link>
                {b.coLuyenTap ? <NutBatDau loai="luyen-tap" noiId={b.id} className={`nut nut-nho ${b.xemXong && !b.xong ? "nut-chinh" : ""}`}>Luyện tập</NutBatDau> : null}
              </div>
            </div>
          </li>
        ))}
      </ol>
      <section className="the !border-tim !bg-tim-nhat p-5 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
        <div className="flex-1">
          <h2 className="text-2xl">Test cuối đảo</h2>
          <p>{test.mo ? `${test.soCau} câu. Đạt từ 70% để mở đảo tiếp theo.` : "Bài test này chưa mở."}</p>
          {test.caoNhat !== null ? <p className="font-black">Cao nhất: {test.caoNhat}% {dao.testDat ? "✓ Đã đạt" : ""}</p> : ke && test.mo ? <p className="text-nhat">Em nên học hết các bài trước nhé!</p> : null}
        </div>
        {test.mo ? <NutBatDau loai="test" noiId={id} className="nut nut-tim">{test.caoNhat === null ? "Bắt đầu test" : "Làm lại test"}</NutBatDau> : null}
      </section>
      {pdf.length ? (
        <section className="flex flex-wrap items-center justify-center gap-3">
          <h2 className="text-lg">Tải về để in:</h2>
          {pdf.map((p) => <a key={p.id} href={`/api/pdf/${p.id}`} className="nut nut-nho nut-vang" download>⬇ {TEN_PDF[p.loai]}</a>)}
        </section>
      ) : null}
    </div>
  );
}
