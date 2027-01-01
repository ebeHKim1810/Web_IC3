import Link from "next/link";
import { notFound } from "next/navigation";
import { hdDuyet } from "@/app/hanh-dong";
import { DapAnDung } from "@/components/cau-hoi";
import { TheXemTruoc } from "@/components/the-xem-truoc";
import { chupCau, congKhai } from "@/lib/cham";
import { TEN_DANG, type Dang } from "@/lib/noi-dung/schema";
import type { TrangThai } from "@/server/db/schema";
import { noiDungDao } from "@/server/noi-dung";
import { canGiaoVien } from "@/server/phien";

type Nd = NonNullable<Awaited<ReturnType<typeof noiDungDao>>>;

const Nhan = ({ tt }: { tt: TrangThai }) => <span className={`nhan ${tt === "da-duyet" ? "bg-mint-nhat text-mint-dam" : "bg-vang"}`}>{tt === "da-duyet" ? "✓ Đã duyệt" : "Nháp"}</span>;

function NutDuyet({ du, tt, chu, lon }: { du: Record<string, string | string[]>; tt: TrangThai; chu?: string; lon?: boolean }) {
  const moi = tt === "da-duyet" ? "nhap" : "da-duyet";
  return (
    <form action={hdDuyet}>
      {Object.entries(du).flatMap(([k, v]) => [v].flat().map((x) => <input key={k + x} type="hidden" name={k} value={x} />))}
      <input type="hidden" name="trangThai" value={moi} />
      <button className={`nut ${lon ? "" : "nut-nho"} ${moi === "da-duyet" ? "nut-mint" : ""}`}>{chu ?? (moi === "da-duyet" ? "Duyệt" : "Chuyển về Nháp")}</button>
    </form>
  );
}

function Cau({ c, so }: { c: Nd["cau"][number]; so: number }) {
  const b = chupCau(c.noiDung);
  const g = c.noiDung;
  const sai = "luaChon" in g ? g.luaChon.filter((_, i) => ![g.dapAn].flat().includes(i)).map((x) => x.chu) : g.dang === "bam-vung" ? g.vung.filter((_, i) => i !== g.dapAn).map((v) => v.nhan) : [];
  return (
    <li className="rounded-2xl border-3 border-vien p-4 grid gap-2" id={c.id}>
      <div className="flex flex-wrap items-center gap-2 text-sm"><b>Câu {so}</b><span className="nhan bg-tim-nhat">{TEN_DANG[c.dang as Dang]}</span><span className="nhan bg-tim-nhat">Độ khó {c.doKho}</span><Nhan tt={c.trangThai} /><code className="text-nhat">{c.id}</code></div>
      <div className="flex flex-col md:flex-row gap-4">
        {g.hinh ? <img src={`/hinh/${g.hinh}.svg`} alt={g.alt ?? ""} className="w-52 rounded-2xl self-start" /> : null}
        <div className="flex-1 grid gap-2">
          <p className="font-black text-lg">{g.de}</p>
          <DapAnDung cau={congKhai(b)} dapAn={b.dapAn} />
          {g.dang === "nhap" ? <p>Cũng chấp nhận: {g.chapNhan.slice(1).join(", ") || "không"}</p> : null}
          {sai.length ? <p><b>Đáp án sai:</b> {sai.join(" • ")}</p> : null}
          <p><b>Gợi ý:</b> {g.goiY}</p><p><b>Giải thích:</b> {g.giaiThich}</p>
        </div>
      </div>
      <div className="flex gap-2 flex-wrap"><NutDuyet du={{ loai: "cau", id: c.id }} tt={c.trangThai} /><Link className="nut nut-nho" href={`/giao-vien/xem-thu?cau=${c.id}`}>Làm thử</Link></div>
    </li>
  );
}

const Khoi = ({ ten, duyet, tong, children }: { ten: string; duyet: number; tong: number; children: React.ReactNode }) => (
  <details className="the p-4 sm:p-5">
    <summary className="cursor-pointer min-h-12 flex flex-wrap items-center gap-3"><h2 className="text-xl mr-auto">{ten}</h2><span className={`nhan ${duyet === tong ? "bg-mint-nhat text-mint-dam" : "bg-vang"}`}>Đã duyệt {duyet}/{tong}</span></summary>
    <div className="grid gap-4 mt-4">{children}</div>
  </details>
);
const dem = (ds: { trangThai: TrangThai }[]) => ds.filter((x) => x.trangThai === "da-duyet").length;

export default async function DuyetDao({ params }: PageProps<"/giao-vien/noi-dung/[dao]">) {
  await canGiaoVien();
  const nd = await noiDungDao((await params).dao);
  if (!nd) notFound();
  const { dao, bai, cau, phieu } = nd;
  const test = cau.filter((c) => c.mucDich === "test");
  const tat = [...bai, ...cau, ...(phieu ? [phieu] : [])];
  const xong = tat.length > 0 && dem(tat) === tat.length;
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/giao-vien/noi-dung" className="nut nut-nho">← Danh sách</Link>
        <h1 className="text-2xl sm:text-3xl mr-auto">Level {dao.level} – Đảo {dao.so}: {dao.ten}</h1>
        {tat.length ? <NutDuyet du={{ loai: "dao", daoId: dao.id }} tt={xong ? "da-duyet" : "nhap"} chu={xong ? "Chuyển cả đảo về Nháp" : "Duyệt cả đảo"} lon /> : null}
      </div>
      <p>Đã duyệt <b>{dem(tat)}/{tat.length}</b> mục. Bấm vào từng phần để xem. Mỗi bài học được duyệt cùng các thẻ của nó.</p>
      {bai.map((b, i) => {
        const c = cau.filter((x) => x.baiHocId === b.id);
        const nhom = [b, ...c];
        return (
          <Khoi key={b.id} ten={`Bài ${i + 1}. ${b.ten}`} duyet={dem(nhom)} tong={nhom.length}>
            <div className="flex flex-wrap gap-2 items-center"><NutDuyet du={{ loai: "bai-va-cau", bai: b.id, id: c.map((x) => x.id) }} tt={dem(nhom) === nhom.length ? "da-duyet" : "nhap"} chu={dem(nhom) === nhom.length ? "Chuyển cả bài về Nháp" : "Duyệt bài này và các câu luyện tập"} /><span>Riêng phần lý thuyết:</span><Nhan tt={b.trangThai} /><NutDuyet du={{ loai: "bai", id: b.id }} tt={b.trangThai} /></div>
            <h3 className="text-lg">Thẻ bài học</h3>
            <div className="grid lg:grid-cols-2 gap-4">{b.the.map((t, j) => <div key={t.id} className="rounded-2xl border-3 border-vien p-4"><p className="font-black mb-3">Thẻ {j + 1}. {t.noiDung.tieuDe}</p><TheXemTruoc t={t.noiDung} /></div>)}</div>
            <div className="rounded-2xl bg-kem p-4"><b>Ghi nhớ</b><ul className="list-disc pl-6">{b.ghiNho.map((g) => <li key={g}>{g}</li>)}</ul><b>Từ khóa (in trong PDF)</b><ul className="list-disc pl-6">{b.tuKhoa.map((k) => <li key={k.tu}>{k.tu}: {k.nghia}</li>)}</ul></div>
            <h3 className="text-lg">Câu luyện tập</h3>
            <ol className="grid gap-3">{c.map((x, j) => <Cau key={x.id} c={x} so={j + 1} />)}</ol>
          </Khoi>
        );
      })}
      {test.length ? <Khoi ten="Test cuối đảo" duyet={dem(test)} tong={test.length}><NutDuyet du={{ loai: "cau", id: test.map((x) => x.id) }} tt={dem(test) === test.length ? "da-duyet" : "nhap"} chu={dem(test) === test.length ? "Chuyển cả bài test về Nháp" : "Duyệt cả bài test"} /><ol className="grid gap-3">{test.map((x, j) => <Cau key={x.id} c={x} so={j + 1} />)}</ol></Khoi> : null}
      {phieu ? <Khoi ten="Phiếu bài tập và đáp án (PDF)" duyet={dem([phieu])} tong={1}><div className="flex flex-wrap gap-2"><NutDuyet du={{ loai: "phieu", id: phieu.id }} tt={phieu.trangThai} /><a className="nut nut-nho" href={`/api/in/${dao.id}-phieu`} target="_blank">Xem phiếu</a><a className="nut nut-nho" href={`/api/in/${dao.id}-dap-an`} target="_blank">Xem đáp án</a></div></Khoi> : null}
    </div>
  );
}
