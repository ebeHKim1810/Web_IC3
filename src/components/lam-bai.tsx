"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { daDu, dienGiai } from "@/lib/cham";
import { datTest, phanTram } from "@/lib/luat";
import type { TraLoi } from "@/lib/noi-dung/schema";
import type { LuotChoEm, MucCau, PhanHoi } from "@/server/hoc";
import { NutDoc, phat } from "./am-thanh";
import { CauHoi, chuDoc, DapAnDung } from "./cau-hoi";
import { goi } from "./goi-api";
import { Dau, PhaoGiay, Sao, ThanhTien } from "./hieu-ung";
import { AnhNhanVat, NhanVatNoi } from "./nhan-vat";
import { NutBatDau } from "./nut-bat-dau";

const duongDao = (l: LuotChoEm) => `/hoc/${l.level}/${l.daoId}`;

function DeBai({ m, i, tong }: { m: MucCau; i: number; tong: number }) {
  return (
    <div className="mb-4">
      <div className="flex items-center justify-between gap-3">
        <span className="nhan bg-tim-nhat text-tim-dam">Câu {i + 1}/{tong}</span>
        <NutDoc chu={chuDoc(m.cau)} nho />
      </div>
      <h1 className="text-xl sm:text-2xl mt-2">{m.cau.de}</h1>
      {m.cau.hinh && m.cau.dang !== "bam-vung" ? <img src={`/hinh/${m.cau.hinh}.svg`} alt={m.cau.alt ?? ""} className="mt-3 max-h-60 rounded-2xl mx-auto" /> : null}
    </div>
  );
}

/* ================= LUYỆN TẬP ================= */
function LuyenTap({ dau }: { dau: LuotChoEm }) {
  const dieuHuong = useRouter();
  const [luot, setLuot] = useState(dau);
  const [i, setI] = useState(() => Math.max(0, dau.cau.findIndex((c) => !c.xong)));
  const [nhap, setNhap] = useState<TraLoi | null>(() => dau.cau[Math.max(0, dau.cau.findIndex((c) => !c.xong))]!.traLoi);
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState("");
  const [xemKq, setXemKq] = useState(dau.daNop);
  const [vuaXong, setVuaXong] = useState(false);
  const [rung, setRung] = useState(0);
  const khung = useRef<HTMLDivElement>(null);
  const phanHoi = useRef<HTMLDivElement>(null);
  const m = luot.cau[i]!;

  useEffect(() => {
    if (m.soLan > 0) phanHoi.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [m.soLan, m.xong]);

  if (xemKq) return <KetQuaLuyen luot={luot} vuaXong={vuaXong} />;

  const kiemTra = async () => {
    if (!nhap) return;
    setDang(true);
    setLoi("");
    try {
      const r = await goi<PhanHoi>(`/api/luot/${luot.id}/tra-loi`, { thuTu: i, traLoi: nhap });
      if (r.loai !== "luyen-tap") return;
      phat(r.dung ? "dung" : "sai");
      if (!r.dung) setRung((x) => x + 1);
      if (r.thuong?.sao) dieuHuong.refresh(); // cập nhật số sao ở đầu trang
      setLuot((l) => ({
        ...l, daNop: r.hetBai, soDung: r.soDung, thuong: r.thuong,
        cau: l.cau.map((c, j) => (j === i ? { ...c, traLoi: nhap, soLan: c.soLan + 1, dung: r.dung, xong: r.xong, goiY: r.goiY, loiGiai: r.loiGiai } : c)),
      }));
    } catch (e) {
      setLoi((e as Error).message);
    } finally {
      setDang(false);
    }
  };
  const tiep = () => {
    const ke = luot.cau.findIndex((c) => !c.xong);
    if (ke < 0) {
      phat("thang");
      setVuaXong(true);
      setXemKq(true);
    } else {
      setI(ke);
      setNhap(luot.cau[ke]!.traLoi);
      khung.current?.scrollIntoView({ block: "start" });
    }
  };
  const xongSo = luot.cau.filter((c) => c.xong).length;

  return (
    <div ref={khung} className="grid gap-4 scroll-mt-4">
      <div className="flex items-center gap-3">
        <Link href={duongDao(luot)} className="nut nut-nho" aria-label="Về đảo">← Đảo</Link>
        <div className="flex-1"><ThanhTien phanTram={phanTram(xongSo, luot.tong)} nhan="Tiến độ luyện tập" /></div>
        <span className="font-black">{xongSo}/{luot.tong}</span>
      </div>
      <section key={i} className="the p-4 sm:p-7 hien">
        <DeBai m={m} i={i} tong={luot.tong} />
        <div key={rung} className={rung && !m.xong ? "rung" : ""}>
          <CauHoi cau={m.cau} traLoi={nhap} khoa={m.xong || dang} dapAn={m.loiGiai?.dapAn} onDoi={setNhap} />
        </div>
        {loi ? <p role="alert" className="mt-3 font-extrabold text-hong-dam">{loi}</p> : null}
        <div ref={phanHoi} aria-live="polite" className="mt-5 empty:hidden">
          {m.xong && m.loiGiai ? (
            <div className="grid gap-4 hien">
              <p className={`flex items-center gap-2 text-xl font-black ${m.dung ? "text-mint-dam" : "text-hong-dam"}`}><Dau dung={!!m.dung} className="size-9 nay" />{m.dung ? "Đúng rồi!" : "Chưa đúng, mình cùng xem nhé!"}</p>
              {m.dung ? null : <div className="rounded-2xl bg-mint-nhat p-4"><DapAnDung cau={m.cau} dapAn={m.loiGiai.dapAn} /></div>}
              <NhanVatNoi id={luot.nhanVat} tt={m.dung ? "vui" : "dong-vien"} hat={i} them={m.loiGiai.giaiThich} />
            </div>
          ) : m.goiY ? (
            <div className="grid gap-3 hien">
              <p className="flex items-center gap-2 text-lg font-black text-hong-dam"><Dau dung={false} />Chưa đúng. Em còn 1 lần thử nữa!</p>
              <NhanVatNoi id={luot.nhanVat} tt="goi-y" hat={i} them={`Gợi ý: ${m.goiY}`} />
            </div>
          ) : null}
        </div>
        <div className="mt-6 flex justify-end">
          {m.xong
            ? <button type="button" className="nut nut-mint w-full sm:w-auto" onClick={tiep}>{xongSo === luot.tong ? "Xem kết quả" : "Câu tiếp theo →"}</button>
            : <button type="button" data-am="rieng" className="nut nut-chinh w-full sm:w-auto" disabled={dang || !daDu(m.cau, nhap)} onClick={kiemTra}>{dang ? "Đang chấm…" : m.soLan ? "Kiểm tra lại" : "Kiểm tra"}</button>}
        </div>
      </section>
    </div>
  );
}

function Thuong({ t }: { t: LuotChoEm["thuong"] }) {
  const coSao = !!t?.sao;
  useEffect(() => {
    if (!coSao) return;
    const h = setTimeout(() => phat("sao"), 1100);
    return () => clearTimeout(h);
  }, [coSao]);
  if (!t || (!t.sao && !t.sticker)) return null;
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {t.sao ? <span className="nhan !text-lg bg-vang nay"><Sao />+{t.sao} sao</span> : null}
      {t.sticker ? <span className="nhan !text-lg bg-tim nay">Nhận sticker mới!</span> : null}
    </div>
  );
}

function KetQuaLuyen({ luot, vuaXong }: { luot: LuotChoEm; vuaXong: boolean }) {
  return (
    <section className="the p-6 sm:p-10 text-center grid justify-items-center gap-4 hien">
      {vuaXong ? <PhaoGiay soManh={45} /> : null}
      <AnhNhanVat id={luot.nhanVat} tt="vui" className="w-40 sm:w-52" />
      <h1 className="text-3xl">Em đã luyện tập xong!</h1>
      <p className="text-xl">Đúng <b className="text-hong-dam">{luot.soDung}/{luot.tong}</b> câu</p>
      <Thuong t={luot.thuong} />
      <div className="flex flex-wrap justify-center gap-3 mt-2">
        <Link href={duongDao(luot)} className="nut nut-chinh">Về đảo</Link>
        {luot.baiHocId ? <NutBatDau loai="luyen-tap" noiId={luot.baiHocId} className="nut">Luyện thêm lần nữa</NutBatDau> : null}
      </div>
    </section>
  );
}

/* ================= TEST ================= */
function LamTest({ dau }: { dau: LuotChoEm }) {
  const dieuHuong = useRouter();
  const [luot, setLuot] = useState(dau);
  const [i, setI] = useState(0);
  const [luu, setLuu] = useState<"" | "dang" | "da" | "loi">("");
  const [loi, setLoi] = useState("");
  const [hoi, setHoi] = useState(false);
  const [dangNop, setDangNop] = useState(false);
  const [vuaNop, setVuaNop] = useState(false);
  const chuaLuu = useRef(new Map<number, TraLoi>());
  const hen = useRef<ReturnType<typeof setTimeout>>(undefined);
  const dangGui = useRef<Promise<void> | null>(null);

  /** Gửi lần lượt từng câu chưa lưu; câu mới sửa trong lúc gửi sẽ được gửi tiếp. */
  const guiHet = (): Promise<void> => {
    clearTimeout(hen.current);
    dangGui.current ??= (async () => {
      setLuu("dang");
      try {
        while (chuaLuu.current.size) {
          const [thuTu, traLoi] = chuaLuu.current.entries().next().value!;
          await goi(`/api/luot/${dau.id}/tra-loi`, { thuTu, traLoi });
          if (chuaLuu.current.get(thuTu) === traLoi) chuaLuu.current.delete(thuTu);
        }
        setLuu("da");
      } catch (e) {
        setLuu("loi");
        throw e;
      } finally {
        dangGui.current = null;
      }
    })();
    return dangGui.current;
  };
  useEffect(() => {
    const canh = (e: BeforeUnloadEvent) => { if (chuaLuu.current.size) e.preventDefault(); };
    window.addEventListener("beforeunload", canh);
    return () => { window.removeEventListener("beforeunload", canh); clearTimeout(hen.current); };
  }, []);

  if (luot.daNop) return <KetQuaTest luot={luot} vuaNop={vuaNop} />;

  const m = luot.cau[i]!;
  const doi = (t: TraLoi) => {
    setLuot((l) => ({ ...l, cau: l.cau.map((c, j) => (j === i ? { ...c, traLoi: t } : c)) }));
    chuaLuu.current.set(i, t);
    setLuu("dang");
    clearTimeout(hen.current);
    hen.current = setTimeout(() => void guiHet().catch(() => {}), 450);
  };
  const chuyen = (j: number) => {
    setI(j);
    if (chuaLuu.current.size) void guiHet().catch(() => {});
  };
  const chuaLam = luot.cau.filter((c) => !daDu(c.cau, c.traLoi)).length;
  const nop = async () => {
    setDangNop(true);
    setLoi("");
    try {
      if (dangGui.current) await dangGui.current.catch(() => {});
      if (chuaLuu.current.size) await guiHet();
      const kq = await goi<LuotChoEm>(`/api/luot/${luot.id}/nop`);
      setVuaNop(true);
      setLuot(kq);
      if (kq.thuong?.sao) dieuHuong.refresh();
      phat(datTest(kq.soDung ?? 0, kq.tong) ? "thang" : "co-len");
      window.scrollTo({ top: 0 });
    } catch (e) {
      setLoi((e as Error).message);
      setDangNop(false);
    }
  };

  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-3">
        <AnhNhanVat id={luot.nhanVat} tinh className="w-14" />
        <h2 className="flex-1 text-lg">{luot.ten}</h2>
        <span className="text-sm text-nhat" aria-live="polite">{luu === "da" ? "✓ Đã lưu" : luu === "dang" ? "Đang lưu…" : luu === "loi" ? "Chưa lưu được" : ""}</span>
      </div>
      <nav aria-label="Chuyển câu" className="flex flex-wrap gap-2">
        {luot.cau.map((c, j) => {
          const xong = daDu(c.cau, c.traLoi);
          return <button key={j} type="button" onClick={() => chuyen(j)} aria-current={i === j ? "step" : undefined} aria-label={`Câu ${j + 1}, ${xong ? "đã làm" : "chưa làm"}`}
            className={`size-12 rounded-2xl border-3 font-black ${i === j ? "border-tim-dam ring-4 ring-tim" : "border-vien"} ${xong ? "bg-mint" : "bg-white"}`}>{j + 1}{xong ? <span aria-hidden className="text-[.65rem] align-super">✓</span> : null}</button>;
        })}
      </nav>
      <section key={i} className="the p-4 sm:p-7">
        <DeBai m={m} i={i} tong={luot.tong} />
        <CauHoi cau={m.cau} traLoi={m.traLoi} khoa={dangNop} onDoi={doi} />
        <div className="mt-7 flex flex-wrap justify-between gap-3">
          <button type="button" className="nut" disabled={i === 0} onClick={() => chuyen(i - 1)}>← Câu trước</button>
          {i < luot.tong - 1 ? <button type="button" className="nut nut-tim" onClick={() => chuyen(i + 1)}>Câu sau →</button> : <button type="button" className="nut nut-chinh" onClick={() => setHoi(true)}>Nộp bài</button>}
        </div>
      </section>
      {i < luot.tong - 1 ? <button type="button" className="nut nut-nho justify-self-end" onClick={() => setHoi(true)}>Nộp bài</button> : null}
      {hoi ? <HopHoi onDong={() => !dangNop && setHoi(false)}>
        <AnhNhanVat id={luot.nhanVat} tinh className="w-28 mx-auto" />
        <h2 className="text-2xl mt-2">Em muốn nộp bài chứ?</h2>
        <p className="mt-2">{chuaLam ? `Còn ${chuaLam} câu chưa làm xong.` : "Em đã làm hết các câu. Giỏi quá!"}</p>
        {loi ? <p role="alert" className="mt-2 font-extrabold text-hong-dam">{loi}</p> : null}
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button type="button" className="nut" disabled={dangNop} onClick={() => setHoi(false)}>Xem lại</button>
          <button type="button" className="nut nut-chinh" disabled={dangNop} onClick={nop}>{dangNop ? "Đang nộp…" : "Nộp bài"}</button>
        </div>
      </HopHoi> : null}
    </div>
  );
}

export function HopHoi({ children, onDong }: { children: React.ReactNode; onDong: () => void }) {
  const r = useRef<HTMLDialogElement>(null);
  useEffect(() => { r.current?.showModal(); }, []);
  return (
    <dialog ref={r} onCancel={(e) => { e.preventDefault(); onDong(); }} className="the m-auto p-6 sm:p-8 text-center w-[min(92vw,30rem)] text-muc backdrop:bg-muc/50 hien">
      {children}
    </dialog>
  );
}

function KetQuaTest({ luot, vuaNop }: { luot: LuotChoEm; vuaNop: boolean }) {
  const soDung = luot.soDung ?? 0;
  const dat = datTest(soDung, luot.tong);
  const pt = dat ? phanTram(soDung, luot.tong) : Math.floor((soDung / luot.tong) * 100);
  return (
    <div className="grid gap-5">
      {vuaNop && dat ? <PhaoGiay soManh={pt === 100 ? 130 : 80} /> : null}
      <section className={`the p-6 sm:p-10 text-center grid justify-items-center gap-3 hien ${dat ? "!bg-mint-nhat" : "!bg-kem"}`}>
        <AnhNhanVat id={luot.nhanVat} tt={dat ? "vui" : "dong-vien"} className="w-40 sm:w-52" />
        <h1 className="text-3xl sm:text-4xl">{dat ? (pt === 100 ? "Tuyệt đối! 100%!" : "Chúc mừng! Em đã đạt!") : "Em đã rất cố gắng!"}</h1>
        <p className="text-5xl font-black text-hong-dam nay">{pt}%</p>
        <p className="text-lg">Đúng {soDung}/{luot.tong} câu. {dat ? "" : "Cần từ 70% để đạt. Ôn lại rồi thử tiếp nhé!"}</p>
        <Thuong t={luot.thuong} />
        <div className="flex flex-wrap justify-center gap-3 mt-2">
          <Link href={dat ? `/hoc/${luot.level}` : duongDao(luot)} className="nut nut-chinh">{dat ? "Về bản đồ" : "Ôn lại bài"}</Link>
          <NutBatDau loai="test" noiId={luot.daoId} className="nut">Làm lại test</NutBatDau>
        </div>
      </section>
      <h2 className="text-2xl">Xem lại từng câu</h2>
      <ol className="grid gap-3">
        {luot.cau.map((c, i) => (
          <li key={i} className="the !rounded-3xl">
            <details open={!c.dung}>
              <summary className="p-4 flex gap-3 items-center font-extrabold cursor-pointer min-h-14"><Dau dung={!!c.dung} /><span className="flex-1">Câu {i + 1}. {c.cau.de}</span><span className={`nhan ${c.dung ? "bg-mint-nhat text-mint-dam" : "bg-hong-nhat text-hong-dam"}`}>{c.dung ? "Đúng" : "Sai"}</span></summary>
              <div className="px-4 pb-4 grid gap-3 sm:pl-14">
                {c.dung ? null : <div><p className="font-black text-hong-dam">Em trả lời:</p>{dienGiai(c.cau, c.traLoi).length ? <ul className="mt-1">{dienGiai(c.cau, c.traLoi).map((d) => <li key={d}>{d}</li>)}</ul> : <p>(chưa trả lời)</p>}</div>}
                {c.loiGiai ? <><DapAnDung cau={c.cau} dapAn={c.loiGiai.dapAn} /><p className="rounded-2xl bg-tim-nhat p-3">{c.loiGiai.giaiThich}</p></> : null}
              </div>
            </details>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function LamBai({ luot }: { luot: LuotChoEm }) {
  return luot.loai === "test" ? <LamTest dau={luot} /> : <LuyenTap dau={luot} />;
}
