"use client";

import { useState } from "react";
import { cham, congKhai, daDu } from "@/lib/cham";
import type { BanChup, TraLoi } from "@/lib/noi-dung/schema";
import { phat } from "./am-thanh";
import { CauHoi, DapAnDung } from "./cau-hoi";
import { Dau } from "./hieu-ung";

/** Chỉ dùng ở trang giáo viên, nên được phép nhận cả đáp án. */
export function XemThu({ ban, ten }: { ban: BanChup; ten: string }) {
  const [b] = useState(ban);
  const [tl, setTl] = useState<TraLoi | null>(null);
  const [lan, setLan] = useState(0);
  const [dung, setDung] = useState<boolean | null>(null);
  const cau = congKhai(b);
  const xong = dung === true || lan >= 2;
  return (
    <section className="the p-4 sm:p-6" data-dang={b.dang}>
      <span className="nhan bg-tim-nhat text-tim-dam">{ten}</span>
      <h2 className="text-xl my-3">{b.de}</h2>
      <CauHoi cau={cau} traLoi={tl} khoa={xong} dapAn={xong ? b.dapAn : undefined} onDoi={setTl} />
      <div aria-live="polite" className="mt-4 grid gap-2">
        {dung !== null ? <p className={`flex gap-2 items-center font-black ${dung ? "text-mint-dam" : "text-hong-dam"}`}><Dau dung={dung} />{dung ? "Đúng rồi!" : "Chưa đúng."}</p> : null}
        {dung === false && !xong ? <p>Gợi ý: {b.goiY}</p> : null}
        {xong ? <>{dung ? null : <DapAnDung cau={cau} dapAn={b.dapAn} />}<p className="rounded-2xl bg-tim-nhat p-3">{b.giaiThich}</p></> : null}
      </div>
      <div className="mt-4 flex gap-3">
        {xong || dung !== null ? <button type="button" className="nut" onClick={() => { setTl(null); setLan(0); setDung(null); }}>Làm lại</button> : null}
        {xong ? null : <button type="button" data-am="rieng" className="nut nut-chinh" disabled={!daDu(cau, tl)} onClick={() => { const d = cham(b.dapAn, tl); phat(d ? "dung" : "sai"); setDung(d); setLan(lan + 1); }}>Kiểm tra</button>}
      </div>
    </section>
  );
}
