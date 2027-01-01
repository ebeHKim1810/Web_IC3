import { asc, eq, inArray } from "drizzle-orm";
import { AnhNhanVat } from "@/components/nhan-vat";
import { layDb } from "@/server/db";
import { hocSinh, lop } from "@/server/db/schema";
import { canGiaoVien } from "@/server/phien";
import { DatLaiPin } from "./dat-lai-pin";

export default async function LopHoc() {
  const gv = await canGiaoVien();
  const db = await layDb();
  const dsLop = await db.select().from(lop).where(eq(lop.giaoVienId, gv.id)).orderBy(asc(lop.taoLuc));
  const dsHs = dsLop.length ? await db.select({ id: hocSinh.id, ten: hocSinh.ten, avatar: hocSinh.avatar, lopId: hocSinh.lopId }).from(hocSinh).where(inArray(hocSinh.lopId, dsLop.map((l) => l.id))).orderBy(asc(hocSinh.ten)) : [];
  return (
    <div className="grid gap-5">
      <h1 className="text-3xl">Xin chào {gv.ten}!</h1>
      {dsLop.length ? null : <p className="the p-5">Chưa có lớp nào. Chạy <code>npm run db:demo</code> để tạo lớp demo.</p>}
      {dsLop.map((l) => (
        <section key={l.id} className="the p-5">
          <div className="flex flex-wrap items-center gap-3 mb-4"><h2 className="text-2xl mr-auto">{l.ten}</h2><span className="nhan bg-vang !text-lg">Mã lớp: <b className="tracking-widest">{l.ma}</b></span><span className="nhan bg-mint-nhat">Level đang mở: {l.levelMo.join(", ") || "không"}</span></div>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {dsHs.filter((h) => h.lopId === l.id).map((h) => (
              <li key={h.id} className="rounded-2xl border-3 border-vien p-3 flex items-center gap-3"><AnhNhanVat id={h.avatar} tinh className="w-16" /><span className="text-xl font-black flex-1">{h.ten}</span><DatLaiPin id={h.id} /></li>
            ))}
          </ul>
        </section>
      ))}
      <p className="text-nhat">Tạo lớp, thêm học sinh và xem kết quả sẽ có ở Giai đoạn 2.</p>
    </div>
  );
}
