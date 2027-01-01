import { banDo, LoiHoc } from "@/server/hoc";
import { hocSinhTaiDuoc, TEN_PDF, trangThaiPdf } from "@/server/noi-dung";
import { giaoVienHienTai, hocSinhHienTai } from "@/server/phien";
import { layStorage } from "@/server/storage";

const loi = (status: number, chu: string) => new Response(chu, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });

export async function GET(_: Request, { params }: RouteContext<"/api/pdf/[id]">) {
  const m = /^(l([1-3])-d[1-7])-(ly-thuyet|phieu|dap-an)$/.exec((await params).id);
  if (!m) return loi(404, "Không tìm thấy file.");
  const [, daoId, level, loai] = m;
  const gv = await giaoVienHienTai();
  const hs = gv ? null : await hocSinhHienTai();
  if (!gv && !hs) return loi(401, "Em cần đăng nhập trước nhé!");
  // Chặn đáp án trước khi đọc bất cứ thứ gì.
  if (hs && loai === "dap-an") return loi(403, "File này chỉ dành cho thầy cô.");
  const p = (await trangThaiPdf(daoId!)).find((x) => x.loai === loai);
  if (!p?.file) return loi(404, "File này chưa được tạo.");
  if (hs) {
    try {
      const d = (await banDo(hs, Number(level))).dao.find((x) => x.id === daoId);
      if (d?.trangThai !== "mo" || !hocSinhTaiDuoc(p)) return loi(403, "File này chưa mở cho em.");
    } catch (e) {
      if (e instanceof LoiHoc) return loi(e.ma, e.message);
      throw e;
    }
  }
  const du = await layStorage().doc(p.file.khoaLuu);
  if (!du) return loi(404, "File này chưa được tạo.");
  const ten = `Level ${level} - Đảo ${daoId!.slice(-1)} - ${TEN_PDF[p.loai]}.pdf`;
  return new Response(new Uint8Array(du), {
    headers: {
      "Content-Type": "application/pdf", "Cache-Control": "private, no-store",
      "Content-Disposition": `attachment; filename="${p.id}.pdf"; filename*=UTF-8''${encodeURIComponent(ten)}`,
    },
  });
}
