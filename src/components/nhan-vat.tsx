"use client";

import { useState } from "react";
import { anhNhanVat, anhTinh, timNhanVat, type TrangThaiNV } from "@/lib/nhan-vat";
import { NutDoc } from "./am-thanh";

export function AnhNhanVat({ id, tt = "chao", tinh, className = "" }: { id: string; tt?: TrangThaiNV; tinh?: boolean; className?: string }) {
  const n = timNhanVat(id);
  return <img src={tinh ? anhTinh(n.id) : anhNhanVat(n, tt)} alt={`${n.ten}, bạn ${n.loai}`} className={className} draggable={false} />;
}

/** Nhân vật kèm bong bóng thoại. Lời thoại chọn theo `hat` để server và trình duyệt khớp nhau. */
export function NhanVatNoi({ id, tt, hat = 0, them, className = "" }: { id: string; tt: TrangThaiNV; hat?: number; them?: string; className?: string }) {
  const n = timNhanVat(id);
  const ds = n.loiThoai[tt];
  const cau = ds[Math.abs(hat) % ds.length]!;
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <AnhNhanVat id={id} tt={tt} className="w-24 sm:w-32 shrink-0" />
      <div className="relative the !rounded-3xl px-4 py-3 flex-1 min-w-0">
        <span aria-hidden className="absolute -left-[11px] top-1/2 -translate-y-1/2 size-4 rotate-45 bg-white border-l-3 border-b-3 border-vien" />
        <p className="font-extrabold"><span className="text-hong-dam">{n.ten}:</span> {cau}</p>
        {them ? <p className="mt-1">{them}</p> : null}
        <div className="empty:hidden mt-2"><NutDoc chu={them ? `${cau} ${them}` : cau} giong={n.giong} nho /></div>
      </div>
    </div>
  );
}

/** Chạm vào bạn đồng hành để nghe câu khác. */
export function BanDongHanh({ id, loi, hat }: { id: string; loi: string; hat: number }) {
  const [lan, setLan] = useState(0);
  const n = timNhanVat(id);
  const tt: TrangThaiNV = lan % 2 ? "vui" : "chao";
  const ds = n.loiThoai[tt];
  return (
    <button type="button" onClick={() => setLan((x) => x + 1)} className="flex items-center gap-3 text-left w-full rounded-3xl" aria-label={`${n.ten} nói: ${lan ? ds[(hat + lan) % ds.length] : loi}. Chạm để nghe câu khác`}>
      <AnhNhanVat id={id} tt={tt} className="w-28 sm:w-40 shrink-0" />
      <span className="the !rounded-3xl px-4 py-3 font-extrabold text-lg">{lan ? ds[(hat + lan) % ds.length] : loi}</span>
    </button>
  );
}
