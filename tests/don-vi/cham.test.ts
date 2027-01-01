import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cham, chupCau, congKhai, daDu, dienGiai, hopLe } from "@/lib/cham";
import { kiemTraDao } from "@/lib/noi-dung/kiem-tra";
import { DANG, zDao, type BanChup, type CauGoc, type TraLoi } from "@/lib/noi-dung/schema";

const tho = JSON.parse(readFileSync("content/level-1/dao-7.json", "utf8"));
const d7 = zDao.parse(tho);
const tatCa = [...d7.bai.flatMap((b) => b.luyenTap), ...d7.test];
const mau = (dang: string) => tatCa.find((c) => c.dang === dang)!;

const traDung = (b: BanChup): TraLoi => ("chu" in b.dapAn ? { chu: b.dapAn.chu[0]! } : b.dapAn);
function traSai(b: BanChup): TraLoi {
  if ("chu" in b.dapAn) return { chu: "không phải đâu" };
  if ("chon" in b.dapAn) {
    const dung = b.dapAn.chon;
    const khac = [...(b.luaChon ?? []), ...(b.vung ?? [])].map((x) => x.id).filter((x) => !dung.includes(x));
    return { chon: [khac[0]!, ...dung.slice(1)] };
  }
  const k = Object.keys(b.dapAn.dat);
  const o = b.nhanDinh ? ["d", "s"] : b.o!.map((x) => x.id);
  return { dat: { ...b.dapAn.dat, [k[0]!]: o.find((x) => x !== (b.dapAn as { dat: Record<string, string> }).dat[k[0]!])! } };
}

describe("chấm từng dạng câu", () => {
  it.each(DANG)("%s: đúng, sai, bỏ trống", (dang) => {
    const b = chupCau(mau(dang));
    const c = congKhai(b);
    expect(hopLe(b, traDung(b))).toBe(true);
    expect(daDu(c, traDung(b))).toBe(true);
    expect(cham(b.dapAn, traDung(b))).toBe(true);
    expect(cham(b.dapAn, traSai(b))).toBe(false);
    expect(cham(b.dapAn, null)).toBe(false);
    expect(dienGiai(c, b.dapAn).length).toBeGreaterThan(0);
  });

  it("mọi câu trong Đảo 7 đều chấm đúng với đáp án gốc", () => {
    for (const c of tatCa) {
      const b = chupCau(c);
      expect(cham(b.dapAn, traDung(b)), c.id).toBe(true);
      expect(cham(b.dapAn, traSai(b)), c.id).toBe(false);
    }
  });

  it("nhập: bỏ qua hoa/thường, khoảng trắng thừa, dấu chấm cuối và cách gõ dấu", () => {
    const b = chupCau(mau("nhap"));
    for (const s of ["  RÁC ", "Thư   rác", "rác.", "rác".normalize("NFD"), "SPAM"]) expect(cham(b.dapAn, { chu: s }), s).toBe(true);
    for (const s of ["", "ráccc", "thư"]) expect(cham(b.dapAn, { chu: s }), s).toBe(false);
  });

  it("chọn nhiều: thiếu, thừa hoặc lặp đều không được tính đúng", () => {
    const b = chupCau(mau("chon-nhieu"));
    const dung = (b.dapAn as { chon: string[] }).chon;
    expect(cham(b.dapAn, { chon: dung.slice(1) })).toBe(false);
    expect(cham(b.dapAn, { chon: b.luaChon!.map((l) => l.id) })).toBe(false);
    expect(hopLe(b, { chon: [dung[0]!, dung[0]!] })).toBe(false);
    expect(cham(b.dapAn, { chon: [...dung].reverse() })).toBe(true);
  });

  it("từ chối mã lạ và sai kiểu", () => {
    const b = chupCau(mau("phan-loai"));
    expect(hopLe(b, { dat: { lala: b.o![0]!.id } })).toBe(false);
    expect(hopLe(b, { dat: { [b.theKeo![0]!.id]: "lala" } })).toBe(false);
    expect(hopLe(b, { chon: [] })).toBe(false);
  });
});

describe("không để lộ đáp án", () => {
  it("phần công khai không chứa đáp án, gợi ý, giải thích", () => {
    for (const c of tatCa) {
      const s = JSON.stringify(congKhai(chupCau(c)));
      for (const k of ["dapAn", "goiY", "giaiThich", "cauHoiId", '"dung"', '"nhom"']) expect(s, c.id).not.toContain(k);
      expect(s).not.toContain(JSON.stringify(c.giaiThich).slice(1, -1));
      if (c.dang === "nhap") for (const a of c.chapNhan) expect(s.toLowerCase(), c.id).not.toContain(`"${a.toLowerCase()}"`);
    }
  });
  it("câu sắp xếp không bao giờ hiện sẵn đúng thứ tự, mã thẻ thay đổi mỗi lượt", () => {
    const c = mau("sap-xep") as Extract<CauGoc, { dang: "sap-xep" }>;
    for (let i = 0; i < 100; i++) expect(chupCau(c).theKeo!.map((t) => t.chu)).not.toEqual(c.buoc);
    expect(chupCau(c).theKeo!.map((t) => t.id).sort()).not.toEqual(chupCau(c).theKeo!.map((t) => t.id).sort());
  });
});

describe("kiểm tra nội dung", () => {
  const thu = (sua: (d: typeof tho) => void) => {
    const d = structuredClone(tho);
    sua(d);
    return kiemTraDao(d, () => true).loi.join("\n");
  };
  it("bản gốc đạt", () => expect(thu(() => {})).toBe(""));
  it("bắt được các lỗi thường gặp", () => {
    expect(thu((d) => { delete d.test[0].goiY; })).toContain("goiY");
    expect(thu((d) => { d.test[0].dapAn = 9; })).toContain("ngoài danh sách");
    expect(thu((d) => { d.test[1].id = d.test[0].id; })).toContain("trùng ID");
    expect(thu((d) => { d.test[3] = { ...d.test[0], id: d.test[3].id }; })).toContain("trùng câu");
    expect(thu((d) => { d.test.pop(); })).toContain("cần 15");
    expect(thu((d) => { d.bai[0].luyenTap.pop(); })).toContain("cần 8");
    expect(thu((d) => { d.test[1].de = "Chọn đi"; })).toContain("Chọn 2 đáp án");
  });
});
