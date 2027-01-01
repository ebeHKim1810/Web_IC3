"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { The, TheCongKhai } from "@/lib/noi-dung/schema";
import { NutDoc, phat } from "./am-thanh";
import { goi } from "./goi-api";
import { Dau, PhaoGiay, Sao, ThanhTien } from "./hieu-ung";
import { AnhNhanVat, NhanVatNoi } from "./nhan-vat";
import { NutBatDau } from "./nut-bat-dau";

type PhanHoiTh = { tot: boolean; phanHoi: string };
type HoiTh = (chon: number) => Promise<PhanHoiTh>;

const Hinh = ({ ma, alt }: { ma: string; alt: string }) => <img src={`/hinh/${ma}.svg`} alt={alt} className="w-full max-w-xl mx-auto rounded-3xl" draggable={false} />;

function ChuThe({ t }: { t: TheCongKhai }) {
  const chu = t.loai === "lat" ? t.truoc : t.loai === "so-sanh" ? `${t.trai.ten}: ${t.trai.y.join(". ")}. ${t.phai.ten}: ${t.phai.y.join(". ")}` : t.chu;
  return <NutDoc chu={`${t.tieuDe}. ${chu}`} nho />;
}

function TheLat({ t }: { t: Extract<The, { loai: "lat" }> }) {
  const [lat, setLat] = useState(false);
  return (
    <button type="button" data-am="rieng" className="lat block w-full text-left rounded-3xl" aria-label={lat ? t.sau : `${t.truoc} Chạm để lật thẻ`} onClick={() => { phat("lat"); setLat(!lat); }}>
      <span className="lat-trong" data-lat={lat}>
        <span className="lat-mat grid gap-4 rounded-3xl border-3 border-vang bg-kem p-4 sm:p-6 text-center content-center" aria-hidden={lat}>
          <Hinh ma={t.hinh} alt={t.alt} />
          <span className="text-xl font-extrabold">{t.truoc}</span>
          <span className="nhan bg-vang mx-auto">Chạm để lật thẻ ↻</span>
        </span>
        <span className="lat-mat lat-sau grid gap-4 rounded-3xl border-3 border-mint bg-mint-nhat p-6 text-center content-center" aria-hidden={!lat}>
          <span className="text-2xl font-black leading-snug">{t.sau}</span>
          <span className="nhan bg-white mx-auto">Lật lại ↻</span>
        </span>
      </span>
    </button>
  );
}

function TheCham({ t }: { t: Extract<The, { loai: "cham" }> }) {
  const [mo, setMo] = useState<number | null>(null);
  const [da, setDa] = useState<number[]>([]);
  return (
    <div>
      <p className="text-lg mb-3 text-center">{t.chu}</p>
      <div className="relative max-w-xl mx-auto">
        <Hinh ma={t.hinh} alt={t.alt} />
        {t.diem.map((d, i) => (
          <button key={d.nhan} type="button" data-am="rieng" aria-label={d.nhan} aria-expanded={mo === i} style={{ left: `${d.x}%`, top: `${d.y}%` }}
            onClick={() => { phat("dat"); setMo(i); setDa((x) => (x.includes(i) ? x : [...x, i])); }}
            className={`absolute size-12 -translate-1/2 rounded-full border-3 border-muc font-black text-2xl leading-none shadow-lg transition-transform hover:scale-110 ${mo === i ? "bg-hong scale-110" : da.includes(i) ? "bg-mint" : "bg-vang"}`}>{da.includes(i) ? "✓" : "+"}</button>
        ))}
      </div>
      <div aria-live="polite" className="mt-4 min-h-24 rounded-2xl bg-tim-nhat p-4 text-center grid content-center">
        {mo === null ? <span className="text-nhat">Còn {t.diem.length} điều bí mật đang chờ em!</span> : <span key={mo} className="hien"><b className="text-tim-dam text-xl block">{t.diem[mo]!.nhan}</b>{t.diem[mo]!.chu}</span>}
      </div>
    </div>
  );
}

function TheTinhHuong({ t, hoi }: { t: Extract<TheCongKhai, { loai: "tinh-huong" }>; hoi: HoiTh }) {
  const [kq, setKq] = useState<(PhanHoiTh & { i: number }) | null>(null);
  const [loi, setLoi] = useState("");
  return (
    <div className="grid md:grid-cols-2 gap-4 items-start">
      <div><Hinh ma={t.hinh} alt={t.alt} /><p className="text-lg mt-3 text-center">{t.chu}</p></div>
      <div className="grid gap-3">
        {t.luaChon.map((l, i) => (
          <button key={l.chu} type="button" data-am="rieng" className="lua-chon flex items-center gap-3" data-kq={kq?.i === i ? (kq.tot ? "dung" : "sai") : undefined}
            onClick={async () => {
              setLoi("");
              try {
                const r = await hoi(i);
                phat(r.tot ? "dung" : "sai");
                setKq({ ...r, i });
              } catch (e) { setLoi((e as Error).message); }
            }}>{kq?.i === i ? <Dau dung={kq.tot} /> : null}{l.chu}</button>
        ))}
        <div aria-live="polite">{kq ? <p key={kq.i} className={`rounded-2xl p-4 font-extrabold hien ${kq.tot ? "bg-mint-nhat" : "bg-hong-nhat"}`}>{kq.phanHoi}</p> : loi ? <p className="text-hong-dam">{loi}</p> : null}</div>
      </div>
    </div>
  );
}

export function NoiDungThe({ t, hoi }: { t: TheCongKhai; hoi: HoiTh }) {
  switch (t.loai) {
    case "khai-niem": return <div><Hinh ma={t.hinh} alt={t.alt} /><p className="text-xl sm:text-2xl mt-4 text-center max-w-2xl mx-auto leading-relaxed">{t.chu}</p></div>;
    case "lat": return <TheLat t={t} />;
    case "cham": return <TheCham t={t} />;
    case "tinh-huong": return <TheTinhHuong t={t} hoi={hoi} />;
    case "so-sanh": return (
      <div className="grid sm:grid-cols-2 gap-4">
        {[t.trai, t.phai].map((c, i) => (
          <div key={c.ten} className={`rounded-3xl border-3 p-4 sm:p-5 ${i ? "border-hong bg-hong-nhat" : "border-mint bg-mint-nhat"}`}>
            <h2 className="text-xl text-center mb-3">{c.ten}</h2>
            <ul className="grid gap-2.5">{c.y.map((y) => <li key={y} className="rounded-2xl bg-white px-4 py-3 font-extrabold">{y}</li>)}</ul>
          </div>
        ))}
      </div>
    );
  }
}

type Props = {
  bai: { id: string; ten: string; ghiNho: string[] }; nhanVat: string; veDao: string; coLuyenTap: boolean;
  the: { id: string; noiDung: TheCongKhai }[];
};

export function BaiHoc({ bai, nhanVat, veDao, coLuyenTap, the }: Props) {
  const [i, setI] = useState(0);
  const [loi, setLoi] = useState("");
  const dieuHuong = useRouter();
  const [thuong, setThuong] = useState<{ sao: number } | null>(null);
  const cuoi = i === the.length;
  const t = the[i]?.noiDung;

  const sang = async (j: number) => {
    setI(j);
    window.scrollTo({ top: 0 });
    if (j === the.length) {
      phat("thang");
      try {
        const t = await goi<{ sao: number }>(`/api/bai/${bai.id}/xem`);
        setThuong(t);
        if (t.sao) dieuHuong.refresh();
      } catch (e) { setLoi((e as Error).message); }
    }
  };

  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-3">
        <Link href={veDao} className="nut nut-nho" aria-label="Về đảo">← Đảo</Link>
        <div className="flex-1"><ThanhTien phanTram={Math.round((i / the.length) * 100)} nhan="Tiến độ bài học" /></div>
        <span className="font-black">{Math.min(i + 1, the.length)}/{the.length}</span>
      </div>
      {t && !cuoi ? (
        <section key={i} className="the p-4 sm:p-7 hien">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div><p className="text-nhat text-sm">{bai.ten}</p><h1 className="text-2xl sm:text-3xl">{t.tieuDe}</h1></div>
            <div className="flex items-center gap-2"><ChuThe t={t} /><AnhNhanVat id={nhanVat} tt={t.loai === "lat" || t.loai === "tinh-huong" ? "goi-y" : "chao"} className="w-16 sm:w-20" /></div>
          </div>
          <NoiDungThe t={t} hoi={(chon) => goi(`/api/the/${the[i]!.id}/chon`, { chon })} />
          <div className="mt-6 flex justify-between gap-3">
            <button type="button" className="nut" disabled={i === 0} onClick={() => sang(i - 1)}>← Trước</button>
            <button type="button" className="nut nut-chinh" onClick={() => sang(i + 1)}>{i === the.length - 1 ? "Xong bài" : "Tiếp →"}</button>
          </div>
        </section>
      ) : (
        <section className="the p-5 sm:p-8 grid gap-5 hien">
          <PhaoGiay soManh={30} />
          <h1 className="text-3xl text-center">Ghi nhớ</h1>
          <ul className="grid gap-3 max-w-2xl mx-auto w-full">{bai.ghiNho.map((g, k) => <li key={g} className={`rounded-2xl px-5 py-4 text-lg font-extrabold ${["bg-vang", "bg-mint", "bg-tim", "bg-hong"][k]}`}>{g}</li>)}</ul>
          <NhanVatNoi id={nhanVat} tt="vui" hat={bai.ten.length} them={coLuyenTap ? "Mình luyện tập để nhớ lâu hơn nhé!" : undefined} className="max-w-2xl mx-auto w-full" />
          {thuong?.sao ? <p className="nhan !text-lg bg-vang mx-auto nay"><Sao />+{thuong.sao} sao</p> : null}
          {loi ? <p role="alert" className="text-center text-hong-dam font-extrabold">{loi} <button type="button" className="underline min-h-12" onClick={() => sang(the.length)}>Thử lại</button></p> : null}
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" className="nut" onClick={() => sang(0)}>Xem lại</button>
            {coLuyenTap ? <NutBatDau loai="luyen-tap" noiId={bai.id}>Luyện tập thôi!</NutBatDau> : <Link className="nut nut-chinh" href={veDao}>Về đảo</Link>}
          </div>
        </section>
      )}
    </div>
  );
}
