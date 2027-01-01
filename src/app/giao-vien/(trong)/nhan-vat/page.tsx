import { AnhNhanVat } from "@/components/nhan-vat";
import { nhanVatGoc, TEN_TRANG_THAI, TRANG_THAI_NV } from "@/lib/nhan-vat";
import { canGiaoVien } from "@/server/phien";

export default async function TrangNhanVat() {
  await canGiaoVien();
  return (
    <div className="grid gap-5">
      <h1 className="text-3xl">Nhân vật</h1>
      <p>Trang xem 8 nhân vật với 4 trạng thái. Phần đổi ảnh, tên và lời thoại sẽ có ở Giai đoạn 2.</p>
      {nhanVatGoc.map((n) => (
        <section key={n.id} className="the p-5">
          <h2 className="text-xl">{n.ten} <span className="font-semibold text-nhat text-base">– {n.loai}, {n.dao}. {n.net}.</span></h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
            {TRANG_THAI_NV.map((t) => (
              <div key={t} className="rounded-2xl bg-tim-nhat p-3"><AnhNhanVat id={n.id} tt={t} className="w-32 mx-auto" /><p className="text-center font-black">{TEN_TRANG_THAI[t]}</p>
                <details className="text-[.9rem]"><summary className="min-h-12 grid place-items-center cursor-pointer underline">Lời thoại</summary><ul className="list-disc pl-5">{n.loiThoai[t].map((l) => <li key={l}>{l}</li>)}</ul></details></div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
