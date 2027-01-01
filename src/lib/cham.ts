import type { BanChup, CauCongKhai, CauGoc, DapAn, PhuongAn, TraLoi } from "./noi-dung/schema";

type NgauNhien = () => number;

export function tron<T>(ds: readonly T[], nn: NgauNhien = Math.random): T[] {
  const a = [...ds];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(nn() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Trộn nhưng không bao giờ trả về đúng thứ tự ban đầu (dùng cho câu sắp xếp). */
function tronKhac<T>(ds: readonly T[], nn: NgauNhien): T[] {
  for (let lan = 0; lan < 20; lan++) {
    const a = tron(ds, nn);
    if (a.some((x, i) => x !== ds[i])) return a;
  }
  return [...ds.slice(1), ds[0]!];
}

/** Cấp mã ngẫu nhiên cho từng phương án, để mã và thứ tự không để lộ đáp án. */
function taoCapMa(nn: NgauNhien) {
  const daDung = new Set<string>();
  return () => {
    let m: string;
    do m = Math.floor(nn() * 36 ** 5).toString(36).padStart(5, "0");
    while (daDung.has(m));
    daDung.add(m);
    return m;
  };
}

/** Chụp câu hỏi tại thời điểm làm bài: trộn phương án, đổi mã, kèm đáp án (chỉ ở server). */
export function chupCau(cau: CauGoc, nn: NgauNhien = Math.random): BanChup {
  const ma = taoCapMa(nn);
  const chung = {
    cauHoiId: cau.id, kyNang: cau.kyNang, dang: cau.dang, de: cau.de,
    ...(cau.hinh ? { hinh: cau.hinh } : {}),
    ...(cau.alt ? { alt: cau.alt } : {}),
    goiY: cau.goiY, giaiThich: cau.giaiThich,
  };
  switch (cau.dang) {
    case "chon-mot":
    case "chon-nhieu": {
      const ds = cau.luaChon.map((l) => ({ id: ma(), ...l }));
      const dung = Array.isArray(cau.dapAn) ? cau.dapAn : [cau.dapAn];
      return {
        ...chung, luaChon: tron(ds, nn),
        ...(cau.dang === "chon-nhieu" ? { soChon: dung.length } : {}),
        dapAn: { chon: dung.map((i) => ds[i]!.id) },
      };
    }
    case "dung-sai": {
      const ds = cau.nhanDinh.map((n) => ({ id: ma(), chu: n.chu, dung: n.dung }));
      return {
        ...chung, kieu: cau.kieu, nhanDinh: tron(ds, nn).map(({ id, chu }) => ({ id, chu })),
        dapAn: { dat: Object.fromEntries(ds.map((d) => [d.id, d.dung ? "d" : "s"])) },
      };
    }
    case "phan-loai": {
      const o = cau.nhom.map((chu) => ({ id: ma(), chu }));
      const the = cau.the.map((t) => ({ id: ma(), chu: t.chu, o: o[t.nhom]!.id }));
      return {
        ...chung, o, theKeo: tron(the, nn).map(({ id, chu }) => ({ id, chu })),
        dapAn: { dat: Object.fromEntries(the.map((t) => [t.id, t.o])) },
      };
    }
    case "noi-cap": {
      const cap = cau.cap.map((c) => ({ o: { id: ma(), chu: c.trai }, the: { id: ma(), chu: c.phai } }));
      return {
        ...chung, o: tron(cap.map((c) => c.o), nn), theKeo: tron(cap.map((c) => c.the), nn),
        dapAn: { dat: Object.fromEntries(cap.map((c) => [c.the.id, c.o.id])) },
      };
    }
    case "sap-xep": {
      const the = cau.buoc.map((chu) => ({ id: ma(), chu }));
      const o = the.map((_, i) => ({ id: `o${i + 1}`, chu: String(i + 1) }));
      return {
        ...chung, o, theKeo: tronKhac(the, nn),
        dapAn: { dat: Object.fromEntries(the.map((t, i) => [t.id, o[i]!.id])) },
      };
    }
    case "nhap":
      return { ...chung, dapAn: { chu: cau.chapNhan } };
    case "bam-vung": {
      const vung = cau.vung.map((v) => ({ id: ma(), ...v }));
      return { ...chung, vung, dapAn: { chon: [vung[cau.dapAn]!.id] } };
    }
  }
}

/** Danh sách trắng các trường được gửi xuống trình duyệt. Không bao giờ có đáp án, gợi ý, giải thích. */
export function congKhai(b: BanChup): CauCongKhai {
  const { dang, de, hinh, alt, luaChon, soChon, kieu, nhanDinh, o, theKeo, vung } = b;
  return { dang, de, hinh, alt, luaChon, soChon, kieu, nhanDinh, o, theKeo, vung };
}

export function chuanHoa(s: string): string {
  return s.normalize("NFC").toLocaleLowerCase("vi").replace(/\s+/g, " ").trim().replace(/[.!]+$/, "").trim();
}

const coKhoa = <K extends string>(o: object, k: K): o is Record<K, never> => k in o;

/** Kiểm tra câu trả lời có đúng kiểu và chỉ dùng mã có thật trong câu. */
export function hopLe(b: BanChup, t: TraLoi): boolean {
  if (coKhoa(b.dapAn, "chu")) return "chu" in t;
  if (coKhoa(b.dapAn, "chon")) {
    if (!("chon" in t)) return false;
    const ma = new Set([...(b.luaChon ?? []), ...(b.vung ?? [])].map((x) => x.id));
    return new Set(t.chon).size === t.chon.length && t.chon.every((x) => ma.has(x));
  }
  if (!("dat" in t)) return false;
  const the = new Set([...(b.nhanDinh ?? []), ...(b.theKeo ?? [])].map((x) => x.id));
  const o = new Set(b.nhanDinh ? ["d", "s"] : (b.o ?? []).map((x) => x.id));
  return Object.entries(t.dat).every(([k, v]) => the.has(k) && o.has(v));
}

/** Đúng hoàn toàn mới tính là đúng. */
export function cham(dapAn: DapAn, t: TraLoi | null | undefined): boolean {
  if (!t) return false;
  if ("chu" in dapAn) return "chu" in t && dapAn.chu.some((c) => chuanHoa(c) === chuanHoa(t.chu as string));
  if ("chon" in dapAn) {
    if (!("chon" in t)) return false;
    const a = new Set(t.chon);
    return a.size === dapAn.chon.length && dapAn.chon.every((x) => a.has(x));
  }
  if (!("dat" in t)) return false;
  const k = Object.keys(dapAn.dat);
  return Object.keys(t.dat).length === k.length && k.every((x) => t.dat[x] === dapAn.dat[x]);
}

/** Học sinh đã trả lời đủ chưa (để bật nút Kiểm tra). */
export function daDu(c: CauCongKhai, t: TraLoi | null | undefined): boolean {
  if (!t) return false;
  if ("chu" in t) return t.chu.trim() !== "";
  if ("chon" in t) return t.chon.length === (c.soChon ?? 1);
  return Object.keys(t.dat).length === (c.nhanDinh ?? c.theKeo ?? []).length;
}

/** Diễn đạt một câu trả lời (hoặc đáp án) thành các dòng chữ dễ đọc. */
export function dienGiai(c: CauCongKhai, t: TraLoi | DapAn | null | undefined): string[] {
  if (!t) return [];
  const ten = (ds: PhuongAn[] | undefined, id: string) => ds?.find((x) => x.id === id)?.chu ?? "";
  if ("chu" in t) return [Array.isArray(t.chu) ? t.chu[0]! : t.chu];
  if ("chon" in t) {
    return t.chon.map((id) => c.vung?.find((v) => v.id === id)?.nhan ?? ten(c.luaChon, id));
  }
  if (c.nhanDinh) {
    const [d, s] = c.kieu === "co-khong" ? ["Có", "Không"] : ["Đúng", "Sai"];
    return c.nhanDinh.filter((n) => t.dat[n.id]).map((n) => `${n.chu} → ${t.dat[n.id] === "d" ? d : s}`);
  }
  return (c.o ?? []).flatMap((o) => {
    const the = (c.theKeo ?? []).filter((x) => t.dat[x.id] === o.id).map((x) => x.chu);
    if (!the.length) return [];
    return [c.dang === "sap-xep" ? `${o.chu}. ${the[0]}` : `${o.chu}: ${the.join("; ")}`];
  });
}
