import { eq } from "drizzle-orm";
import { XemThu } from "@/components/xem-thu";
import { chupCau } from "@/lib/cham";
import { DANG, TEN_DANG, type Dang } from "@/lib/noi-dung/schema";
import { layDb } from "@/server/db";
import { cauHoi } from "@/server/db/schema";
import { canGiaoVien } from "@/server/phien";

export default async function TrangXemThu({ searchParams }: PageProps<"/giao-vien/xem-thu">) {
  await canGiaoVien();
  const { cau } = await searchParams;
  const db = await layDb();
  const ds = typeof cau === "string"
    ? await db.select().from(cauHoi).where(eq(cauHoi.id, cau))
    : await db.selectDistinctOn([cauHoi.dang]).from(cauHoi).orderBy(cauHoi.dang, cauHoi.thuTu);
  ds.sort((a, b) => DANG.indexOf(a.dang as Dang) - DANG.indexOf(b.dang as Dang));
  return (
    <div className="grid gap-5">
      <h1 className="text-3xl">{typeof cau === "string" ? "Làm thử câu hỏi" : "Xem thử 8 dạng câu hỏi"}</h1>
      <p>Thầy cô làm thử như học sinh. Kết quả ở đây không được lưu lại.</p>
      {ds.length ? null : <p className="the p-5">Không tìm thấy câu hỏi.</p>}
      {ds.map((c) => <XemThu key={c.id} ten={TEN_DANG[c.dang as Dang]} ban={chupCau(c.noiDung)} />)}
    </div>
  );
}
