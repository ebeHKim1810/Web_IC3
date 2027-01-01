import { hocSinhTaiDuoc, tatCaDao, TEN_PDF, trangThaiPdf } from "@/server/noi-dung";
import { canGiaoVien } from "@/server/phien";

const gio = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" });

export default async function KhoPdf() {
  await canGiaoVien();
  const dao = (await tatCaDao()).filter((d) => d.tong);
  const ds = await Promise.all(dao.map(async (d) => ({ d, pdf: await trangThaiPdf(d.id) })));
  const canTao = ds.some((x) => x.pdf.some((p) => p.canTaoLai));
  return (
    <div className="grid gap-5">
      <h1 className="text-3xl">Kho PDF</h1>
      {canTao ? <p role="status" className="rounded-2xl bg-vang p-4 font-extrabold">⚠ PDF cần tạo lại. Tắt web, chạy <code>npm run pdf</code> rồi mở web lại.</p> : null}
      {ds.map(({ d, pdf }) => (
        <section key={d.id} className="the p-5">
          <h2 className="text-xl mb-3">Level {d.level} – Đảo {d.so}: {d.ten}</h2>
          <ul className="grid md:grid-cols-3 gap-3">
            {pdf.map((p) => (
              <li key={p.id} className="rounded-2xl border-3 border-vien p-4 grid gap-2 content-start">
                <b className="text-lg">{TEN_PDF[p.loai]}</b>
                <span className={`nhan justify-self-start ${p.loai === "dap-an" ? "bg-hong-nhat text-hong-dam" : hocSinhTaiDuoc(p) ? "bg-mint-nhat text-mint-dam" : "bg-vang"}`}>{p.loai === "dap-an" ? "Chỉ thầy cô" : hocSinhTaiDuoc(p) ? "Học sinh tải được" : p.daDuyet ? "Học sinh chưa tải được" : "Chờ duyệt nội dung"}</span>
                {p.file ? <span className="text-sm">{p.file.soTrang} trang, tạo lúc {gio.format(p.file.taoLuc)}</span> : null}
                {p.canTaoLai ? <span className="font-extrabold text-hong-dam">{p.file ? "PDF cần tạo lại" : "Chưa tạo PDF"}</span> : null}
                <div className="flex flex-wrap gap-2">{p.file ? <a className="nut nut-nho nut-chinh" href={`/api/pdf/${p.id}`} download>⬇ Tải</a> : null}<a className="nut nut-nho" href={`/api/in/${p.id}`} target="_blank">Xem trang in</a></div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
