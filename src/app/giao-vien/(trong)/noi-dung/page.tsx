import Link from "next/link";
import { tatCaDao } from "@/server/noi-dung";
import { canGiaoVien } from "@/server/phien";

export default async function DanhSachDao() {
  await canGiaoVien();
  const ds = await tatCaDao();
  return (
    <div className="grid gap-5">
      <h1 className="text-3xl">Duyệt nội dung</h1>
      <p>Học sinh chỉ thấy nội dung <b>đã duyệt</b>. Mọi nội dung do AI soạn đều ở trạng thái Nháp.</p>
      {[1, 2, 3].map((lv) => (
        <section key={lv}>
          <h2 className="text-xl mb-2">Level {lv}</h2>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {ds.filter((d) => d.level === lv).map((d) => (
              <li key={d.id} className={`the !rounded-3xl p-4 flex flex-col gap-2 ${d.tong ? "" : "opacity-60"}`}>
                <b>Đảo {d.so}. {d.ten}</b>
                {d.tong ? <><span className={`nhan self-start ${d.duyet === d.tong ? "bg-mint-nhat text-mint-dam" : "bg-vang"}`}>Đã duyệt {d.duyet}/{d.tong}</span><Link href={`/giao-vien/noi-dung/${d.id}`} className="nut nut-nho nut-chinh mt-auto">Xem và duyệt</Link></> : <span className="text-sm">Chưa soạn</span>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
