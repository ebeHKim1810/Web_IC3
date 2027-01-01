"use client";

import type { CauCongKhai, DapAn, TraLoi } from "@/lib/noi-dung/schema";
import { dienGiai } from "@/lib/cham";
import { phat } from "./am-thanh";
import { Dau } from "./hieu-ung";
import { KeoTha } from "./keo-tha";

type Props = {
  cau: CauCongKhai; traLoi: TraLoi | null; khoa: boolean;
  /** Chỉ truyền khi được phép hiện đáp án. */
  dapAn?: DapAn;
  onDoi: (t: TraLoi) => void;
};

/** Văn bản để nút "Đọc to" đọc cả đề lẫn lựa chọn. */
export function chuDoc(c: CauCongKhai) {
  return [c.de, ...[c.luaChon, c.nhanDinh, c.o && c.dang !== "sap-xep" ? c.o : undefined, c.theKeo].flatMap((d) => d?.map((x) => x.chu) ?? [])].join(". ");
}

export function CauHoi({ cau, traLoi, khoa, dapAn, onDoi }: Props) {
  const chon = traLoi && "chon" in traLoi ? traLoi.chon : [];
  const dat = traLoi && "dat" in traLoi ? traLoi.dat : {};
  const dungChon = dapAn && "chon" in dapAn ? dapAn.chon : null;
  const dungDat = dapAn && "dat" in dapAn ? dapAn.dat : undefined;
  const kq = (id: string) => (!dungChon ? undefined : dungChon.includes(id) ? "dung" : chon.includes(id) ? "sai" : undefined);

  const chonMa = (id: string) => {
    if (cau.dang !== "chon-nhieu") return onDoi({ chon: [id] });
    if (chon.includes(id)) return onDoi({ chon: chon.filter((x) => x !== id) });
    if (chon.length < (cau.soChon ?? 1)) onDoi({ chon: [...chon, id] });
  };

  switch (cau.dang) {
    case "chon-mot":
    case "chon-nhieu": {
      const coHinh = cau.luaChon!.some((l) => l.hinh);
      const nhieu = cau.dang === "chon-nhieu";
      return (
        <div role={nhieu ? "group" : "radiogroup"} aria-label="Các lựa chọn">
          {nhieu && !khoa ? <p className="mb-3 font-extrabold text-tim-dam" aria-live="polite">Đã chọn {chon.length}/{cau.soChon}</p> : null}
          <div className={`grid gap-3 ${coHinh ? "grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2"}`}>
            {cau.luaChon!.map((l) => {
              const da = chon.includes(l.id);
              const day = nhieu && !da && chon.length >= (cau.soChon ?? 1);
              return (
                <button key={l.id} type="button" role={nhieu ? "checkbox" : "radio"} aria-checked={da} disabled={khoa} data-chon={da} data-kq={kq(l.id)}
                  onClick={() => chonMa(l.id)} className={`lua-chon flex items-center gap-3 ${coHinh ? "flex-col !text-center" : ""} ${day && !khoa ? "opacity-60" : ""}`}>
                  {l.hinh ? <img src={`/hinh/${l.hinh}.svg`} alt="" className="w-full rounded-xl" /> : null}
                  <span className="flex items-center gap-3">
                    {kq(l.id) ? <Dau dung={kq(l.id) === "dung"} /> : (
                      <span aria-hidden className={`size-7 shrink-0 border-3 border-muc grid place-items-center ${nhieu ? "rounded-lg" : "rounded-full"} ${da ? "bg-tim-dam" : "bg-white"}`}>
                        {da ? <svg viewBox="0 0 12 12" width="14"><path d="M2 6.5l2.6 2.6L10 3" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg> : null}
                      </span>
                    )}
                    <span className="[overflow-wrap:anywhere]">{l.chu}</span>
                    {kq(l.id) ? <span className="sr-only">{kq(l.id) === "dung" ? "(đáp án đúng)" : "(chưa đúng)"}</span> : null}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      );
    }
    case "dung-sai": {
      const nut = cau.kieu === "co-khong" ? [["d", "Có"], ["s", "Không"]] : [["d", "Đúng"], ["s", "Sai"]];
      return (
        <ul className="grid gap-3">
          {cau.nhanDinh!.map((n) => {
            const sai = dungDat && dungDat[n.id] !== dat[n.id];
            return (
              <li key={n.id} role="radiogroup" aria-label={n.chu} className="the !rounded-2xl p-3 sm:px-4 flex flex-col sm:flex-row sm:items-center gap-3">
                <span className="flex-1 font-extrabold flex gap-2 items-center">{dungDat ? <Dau dung={!sai} /> : null}{n.chu}</span>
                <span className="flex gap-2">
                  {nut.map(([k, t]) => (
                    <button key={k} type="button" role="radio" aria-checked={dat[n.id] === k} disabled={khoa} data-chon={dat[n.id] === k}
                      data-kq={dungDat ? (dungDat[n.id] === k ? "dung" : dat[n.id] === k ? "sai" : undefined) : undefined}
                      onClick={() => onDoi({ dat: { ...dat, [n.id]: k! } })} className="lua-chon !min-h-12 !py-1.5 min-w-24 !text-center flex-1 sm:flex-none">{t}</button>
                  ))}
                </span>
              </li>
            );
          })}
        </ul>
      );
    }
    case "phan-loai":
    case "sap-xep":
    case "noi-cap":
      return <KeoTha dang={cau.dang} o={cau.o!} the={cau.theKeo!} dat={dat} khoa={khoa} dapAn={dungDat} onDoi={(d) => onDoi({ dat: d })} />;
    case "nhap":
      return (
        <label className="block max-w-md">
          <span className="sr-only">Câu trả lời của em</span>
          <input className="o-nhap" value={traLoi && "chu" in traLoi ? traLoi.chu : ""} disabled={khoa} maxLength={60} autoComplete="off" autoCapitalize="off" spellCheck={false}
            placeholder="Gõ câu trả lời vào đây" onChange={(e) => onDoi({ chu: e.target.value })} />
        </label>
      );
    case "bam-vung": {
      const daChon = cau.vung!.find((v) => v.id === chon[0]);
      return (
        <div>
          <div className="relative max-w-2xl -mx-3 sm:mx-auto">
            <img src={`/hinh/${cau.hinh}.svg`} alt={cau.alt ?? ""} className="w-full block rounded-3xl" draggable={false} />
            {cau.vung!.map((v) => {
              const k = kq(v.id);
              return (
                <button key={v.id} type="button" aria-label={v.nhan} aria-pressed={chon.includes(v.id)} disabled={khoa} data-am="rieng"
                  onClick={() => { phat("dat"); chonMa(v.id); }}
                  style={{ left: `${v.x}%`, top: `${v.y}%`, width: `${v.w}%`, height: `${v.h}%` }}
                  className={`absolute rounded-xl border-4 transition-colors grid place-items-end ${
                    k === "dung" ? "border-mint-dam bg-mint/40" : k === "sai" ? "border-hong-dam bg-hong/40" : chon.includes(v.id) ? "border-tim-dam bg-tim/40" : khoa ? "border-transparent" : "border-dashed border-tim-dam/35 hover:border-tim-dam hover:bg-tim/25"}`}>
                  {k ? <Dau dung={k === "dung"} className="size-6 m-0.5" /> : null}
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-center font-extrabold" aria-live="polite">{daChon ? <>Em chọn: <span className="text-tim-dam">{daChon.nhan}</span></> : "Chạm vào một vùng trên hình nhé!"}</p>
        </div>
      );
    }
  }
}

/** Đáp án đúng viết bằng chữ. */
export function DapAnDung({ cau, dapAn }: { cau: CauCongKhai; dapAn: DapAn }) {
  return (
    <div>
      <p className="font-black text-mint-dam">Đáp án đúng:</p>
      <ul className="mt-1 grid gap-1">{dienGiai(cau, dapAn).map((d) => <li key={d} className="flex gap-2 items-start"><Dau dung className="size-5 mt-1" />{d}</li>)}</ul>
    </div>
  );
}
