"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { AnhNhanVat } from "@/components/nhan-vat";
import { phat } from "@/components/am-thanh";
import { hdTimLop, hdVaoLop } from "../hanh-dong";

type Lop = { lop: { ma: string; ten: string }; hocSinh: { id: string; ten: string; avatar: string }[] };

export function FormVaoLop() {
  const [lop, setLop] = useState<Lop | null>(null);
  const [em, setEm] = useState<Lop["hocSinh"][number] | null>(null);
  const [ma, setMa] = useState("");
  const [pin, setPin] = useState("");
  const [loi, setLoi] = useState("");
  const [cho, chay] = useTransition();
  const oPin = useRef<HTMLInputElement>(null);

  const thu = (viec: () => Promise<void>) => chay(async () => {
    setLoi("");
    try { await viec(); } catch (e) {
      // redirect() của Next được ném ra như một lỗi đặc biệt, phải để nó đi tiếp.
      if (String((e as { digest?: string }).digest ?? "").startsWith("NEXT_")) throw e;
      setLoi("Mất kết nối. Em thử lại nhé!");
    }
  });
  const timLop = () => thu(async () => {
    const r = await hdTimLop(ma);
    if (r.ok) setLop(r);
    else { phat("sai"); setLoi(r.loi); }
  });
  const vao = (p: string) => thu(async () => {
    const r = await hdVaoLop(lop!.lop.ma, em!.id, p);
    if (r?.loi) { phat("sai"); setLoi(r.loi); setPin(""); oPin.current?.focus(); }
  });
  const go = (p: string) => {
    const s = p.replace(/\D/g, "").slice(0, 4);
    setPin(s);
    if (s.length === 4) vao(s);
  };
  const baoLoi = loi ? <p role="alert" className="mt-4 rounded-2xl bg-hong-nhat p-3 font-extrabold text-hong-dam">{loi}</p> : null;

  if (!lop) return (
    <form className="the p-6 sm:p-10 text-center grid justify-items-center gap-4 hien" onSubmit={(e) => { e.preventDefault(); timLop(); }}>
      <AnhNhanVat id="bip" className="w-36" />
      <h1 className="text-3xl">Mã lớp của em là gì?</h1>
      <label className="w-full max-w-xs"><span className="sr-only">Mã lớp</span>
        <input className="o-nhap text-center !text-3xl tracking-[.2em] uppercase" value={ma} onChange={(e) => setMa(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={12} autoFocus />
      </label>
      <button className="nut nut-chinh !px-10" disabled={cho || ma.trim().length < 4}>{cho ? "Đang tìm…" : "Tiếp tục"}</button>
      {baoLoi}
      <Link href="/" className="min-h-12 grid place-items-center underline underline-offset-4">Về trang đầu</Link>
    </form>
  );

  if (!em) return (
    <section className="the p-5 sm:p-8 text-center hien">
      <h1 className="text-3xl">Em là ai trong lớp?</h1>
      <p className="mt-1 text-nhat">{lop.lop.ten}</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5">
        {lop.hocSinh.map((h) => (
          <button key={h.id} type="button" className="lua-chon !text-center grid justify-items-center gap-1" onClick={() => { setEm(h); setLoi(""); }}>
            <AnhNhanVat id={h.avatar} tinh className="w-24" /><span className="text-xl">{h.ten}</span>
          </button>
        ))}
      </div>
      <button type="button" className="nut nut-nho mt-6" onClick={() => { setLop(null); setLoi(""); }}>← Đổi mã lớp</button>
    </section>
  );

  return (
    <section className="the p-6 sm:p-8 text-center grid justify-items-center gap-4 hien">
      <AnhNhanVat id={em.avatar} className="w-32" />
      <h1 className="text-3xl">Chào {em.ten}! Mã PIN của em?</h1>
      <input ref={oPin} className="o-nhap text-center !text-4xl tracking-[.5em] max-w-60 !pl-[1.5rem]" type="password" inputMode="numeric" autoComplete="off" aria-label="Mã PIN 4 số" value={pin} disabled={cho} autoFocus onChange={(e) => go(e.target.value)} />
      <div className="grid grid-cols-3 gap-2.5">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((k, i) => k ? (
          <button key={i} type="button" disabled={cho} className={`nut !min-h-14 w-20 text-2xl ${k === "⌫" ? "nut-vang" : ""}`} aria-label={k === "⌫" ? "Xóa một số" : `Số ${k}`} onClick={() => (k === "⌫" ? setPin(pin.slice(0, -1)) : go(pin + k))}>{k}</button>
        ) : <span key={i} />)}
      </div>
      {cho ? <p>Đang mở cửa…</p> : baoLoi}
      <button type="button" className="nut nut-nho" onClick={() => { setEm(null); setPin(""); setLoi(""); }}>← Không phải em</button>
    </section>
  );
}
