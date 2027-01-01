import { chuanHoa } from "../cham";
import { zDao, type CauGoc, type DaoGoc, type The } from "./schema";

const SO_LUYEN_TAP = 8;
const SO_TEST = 15;
const TU_TOI_DA = 20;

const demTu = (s: string) => s.trim().split(/\s+/).length;
const tachCau = (s: string) => s.split(/(?<=[.!?])["”]?\s+/).filter(Boolean);

function loiCau(c: CauGoc): string[] {
  const l: string[] = [];
  const trung = (ds: string[]) => new Set(ds.map(chuanHoa)).size !== ds.length;
  const trongKhoang = (i: number, n: number) => i >= 0 && i < n;
  switch (c.dang) {
    case "chon-mot":
      if (!trongKhoang(c.dapAn, c.luaChon.length)) l.push("đáp án nằm ngoài danh sách lựa chọn");
      break;
    case "chon-nhieu":
      if (c.dapAn.some((i) => !trongKhoang(i, c.luaChon.length)) || new Set(c.dapAn).size !== c.dapAn.length) l.push("đáp án không hợp lệ");
      if (c.dapAn.length >= c.luaChon.length) l.push("không có lựa chọn sai nào");
      if (!c.de.includes(`(Chọn ${c.dapAn.length} đáp án)`)) l.push(`đề phải ghi rõ "(Chọn ${c.dapAn.length} đáp án)"`);
      break;
    case "phan-loai":
      if (c.the.some((t) => !trongKhoang(t.nhom, c.nhom.length))) l.push("thẻ thuộc nhóm không tồn tại");
      if (c.nhom.some((_, i) => !c.the.some((t) => t.nhom === i))) l.push("có nhóm không có thẻ nào");
      if (trung(c.the.map((t) => t.chu))) l.push("có thẻ trùng nhau");
      break;
    case "sap-xep":
      if (trung(c.buoc)) l.push("có bước trùng nhau");
      break;
    case "noi-cap":
      if (trung(c.cap.map((x) => x.trai)) || trung(c.cap.map((x) => x.phai))) l.push("có vế trùng nhau nên nối được nhiều cách");
      break;
    case "bam-vung":
      if (!trongKhoang(c.dapAn, c.vung.length)) l.push("đáp án nằm ngoài danh sách vùng");
      c.vung.forEach((a, i) => {
        if (a.x + a.w > 100.5 || a.y + a.h > 100.5) l.push(`vùng "${a.nhan}" vượt ra ngoài hình`);
        c.vung.slice(i + 1).forEach((b) => {
          if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) l.push(`vùng "${a.nhan}" và "${b.nhan}" chồng lên nhau`);
        });
      });
      break;
  }
  if (c.dang === "chon-mot" || c.dang === "chon-nhieu") {
    const ds = c.luaChon.map((x) => x.chu);
    if (trung(ds)) l.push("có lựa chọn trùng nhau");
    if (ds.some((x) => /tất cả (các )?(đáp án|ý)/i.test(x))) l.push('không dùng "tất cả các đáp án trên"');
    const dung = new Set([c.dapAn].flat());
    const dai = (loc: boolean) => ds.filter((_, i) => dung.has(i) === loc).map((x) => x.length);
    if (Math.max(...dai(true)) > Math.max(...dai(false)) * 1.5 + 4) l.push("đáp án đúng dài hơn hẳn các đáp án sai");
  }
  // Gợi ý không được nói thẳng đáp án.
  const dapAn = c.dang === "chon-mot" ? [c.luaChon[c.dapAn]?.chu] : c.dang === "nhap" ? c.chapNhan : [];
  if (dapAn.some((d) => d && d.length > 2 && ` ${chuanHoa(c.goiY)} `.includes(` ${chuanHoa(d)} `))) l.push("gợi ý nói thẳng đáp án");
  if (tachCau(c.giaiThich).length > 2) l.push("giải thích dài hơn 2 câu");
  return l;
}

function loiThe(t: The): string[] {
  const doan = t.loai === "lat" ? [t.truoc, t.sau]
    : t.loai === "cham" ? [t.chu, ...t.diem.map((d) => d.chu)]
    : t.loai === "tinh-huong" ? [t.chu, ...t.luaChon.map((x) => x.phanHoi)]
    : t.loai === "khai-niem" ? [t.chu] : [...t.trai.y, ...t.phai.y];
  const l = doan.flatMap((d) => {
    const cau = tachCau(d);
    return [
      ...(cau.length > 2 ? [`có ${cau.length} câu, tối đa 2: "${d}"`] : []),
      ...cau.filter((c) => demTu(c) > TU_TOI_DA).map((c) => `câu dài hơn ${TU_TOI_DA} từ: "${c}"`),
    ];
  });
  if (t.loai === "tinh-huong" && t.luaChon.filter((x) => x.tot).length !== 1) l.push("tình huống phải có đúng 1 lựa chọn tốt");
  return l;
}

export function cacHinh(d: DaoGoc): string[] {
  const ds = new Set<string>();
  for (const b of d.bai) {
    ds.add(b.hinh);
    for (const t of b.the) if ("hinh" in t) ds.add(t.hinh);
  }
  for (const c of [...d.bai.flatMap((b) => b.luyenTap), ...d.test]) {
    if (c.hinh) ds.add(c.hinh);
    if ("luaChon" in c) for (const l of c.luaChon) if (l.hinh) ds.add(l.hinh);
  }
  return [...ds];
}

/** Trả về danh sách lỗi của một file đảo; rỗng nghĩa là đạt. */
export function kiemTraDao(tho: unknown, hinhCoSan: (ma: string) => boolean): { dao?: DaoGoc; loi: string[] } {
  const r = zDao.safeParse(tho);
  if (!r.success) return { loi: r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`) };
  const d = r.data;
  const loi: string[] = [];
  const tien = `l${d.level}-d${d.so}-`;
  const cau = [...d.bai.flatMap((b) => b.luyenTap), ...d.test];

  for (const b of d.bai) {
    if (b.luyenTap.length !== SO_LUYEN_TAP) loi.push(`${b.id}: có ${b.luyenTap.length} câu luyện tập, cần ${SO_LUYEN_TAP}`);
    if (!b.id.startsWith(tien)) loi.push(`${b.id}: sai Level hoặc đảo`);
    b.luyenTap.forEach((c) => c.id.startsWith(`${b.id}-c`) || loi.push(`${c.id}: không thuộc bài ${b.id}`));
    b.the.forEach((t, i) => loiThe(t).forEach((l) => loi.push(`${b.id} thẻ ${i + 1}: ${l}`)));
  }
  if (d.test.length !== SO_TEST) loi.push(`test: có ${d.test.length} câu, cần ${SO_TEST}`);
  d.test.forEach((c) => c.id.startsWith(`${tien}t`) || loi.push(`${c.id}: câu test phải có mã ${tien}t..`));

  const id = new Set<string>(), de = new Map<string, string>();
  for (const x of [...d.bai, ...cau]) {
    if (id.has(x.id)) loi.push(`${x.id}: trùng ID`);
    id.add(x.id);
  }
  for (const c of cau) {
    // Đề dùng chung như "Mỗi câu sau đúng hay sai?" chỉ trùng khi nội dung cũng trùng.
    const { id: _i, goiY: _g, giaiThich: _t, kyNang: _k, doKho: _d, ...nd } = c;
    void [_i, _g, _t, _k, _d];
    const k = chuanHoa(JSON.stringify(nd));
    if (de.has(k)) loi.push(`${c.id}: trùng câu với ${de.get(k)}`);
    de.set(k, c.id);
    loiCau(c).forEach((l) => loi.push(`${c.id}: ${l}`));
  }
  const dang = new Set(cau.map((c) => c.dang)).size;
  if (dang < 5) loi.push(`chỉ có ${dang} dạng câu hỏi, cần ít nhất 5`);

  d.phieu.baiTap.forEach((b, i) => {
    if (b.kieu === "khoanh" && b.cau.some((c) => c.dapAn >= c.luaChon.length)) loi.push(`phiếu bài ${i + 1}: đáp án không hợp lệ`);
    if (b.kieu === "dien" && b.cau.some((c) => !b.tuChoSan.includes(c.dapAn))) loi.push(`phiếu bài ${i + 1}: đáp án không có trong khung từ`);
  });
  for (const h of cacHinh(d)) if (!hinhCoSan(h)) loi.push(`thiếu hình "${h}"`);
  return { dao: d, loi };
}
