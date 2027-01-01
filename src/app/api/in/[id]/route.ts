import { taoHtmlIn } from "@/server/in";
import { LOAI_PDF, nguonPdf } from "@/server/noi-dung";
import { giaoVienHienTai } from "@/server/phien";

/** Trang HTML in, cùng mẫu với file PDF. Chỉ giáo viên xem được. */
export async function GET(_: Request, { params }: RouteContext<"/api/in/[id]">) {
  if (!(await giaoVienHienTai())) return new Response("Chỉ dành cho thầy cô.", { status: 401, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  const { id } = await params;
  const loai = LOAI_PDF.find((l) => id.endsWith(`-${l}`));
  const n = loai && (await nguonPdf(id.slice(0, 5), loai));
  if (!n) return new Response("Không tìm thấy.", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  return new Response(taoHtmlIn(n), { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store" } });
}
