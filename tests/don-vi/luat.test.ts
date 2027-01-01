import { describe, expect, it } from "vitest";
import { daHetGio, datTest, diemThiThu, lichOn, tienDoDao, xetMoKhoa, type Moc } from "@/lib/luat";

describe("điểm", () => {
  it("thi thử = làm tròn(đúng ÷ tổng × 1000)", () => {
    expect(diemThiThu(0, 31)).toBe(0);
    expect(diemThiThu(22, 31)).toBe(710);
    expect(diemThiThu(21, 31)).toBe(677);
    expect(diemThiThu(25, 36)).toBe(694);
    expect(diemThiThu(42, 42)).toBe(1000);
    expect(diemThiThu(0, 0)).toBe(0);
  });
  it("test đạt từ đúng 70%, không làm tròn lên", () => {
    expect(datTest(7, 10)).toBe(true);
    expect(datTest(10, 15)).toBe(false);
    expect(datTest(11, 15)).toBe(true);
    expect(datTest(139, 199)).toBe(false); // 69,85%
    expect(datTest(0, 0)).toBe(false);
  });
});

describe("hết giờ", () => {
  const g = new Date("2027-01-02T03:00:00Z");
  it("đúng giờ kết thúc là hết; không có giờ thì không hết", () => {
    expect(daHetGio(g, new Date(g.getTime() - 1))).toBe(false);
    expect(daHetGio(g, g)).toBe(true);
    expect(daHetGio(null, g)).toBe(false);
  });
});

describe("mở khóa", () => {
  const ds = (co: number[], dat: number[]) => [1, 2, 3, 4, 5, 6, 7].map((n) => ({ id: `d${n}`, coNoiDung: co.includes(n), dat: dat.includes(n) }));
  const het = [1, 2, 3, 4, 5, 6, 7];
  const lop = { khoaTuanTu: true, daoTat: [] as string[] };
  it("mở lần lượt", () => {
    expect(xetMoKhoa(ds(het, []), lop).dao).toMatchObject({ d1: "mo", d2: "khoa", d7: "khoa" });
    expect(xetMoKhoa(ds(het, [1]), lop).dao).toMatchObject({ d1: "mo", d2: "mo", d3: "khoa" });
    expect(xetMoKhoa(ds(het, [1, 3]), lop).dao).toMatchObject({ d2: "mo", d3: "khoa" });
  });
  it("giai đoạn 1: chỉ Đảo 7 có nội dung thì Đảo 7 mở", () => {
    const r = xetMoKhoa(ds([7], []), lop);
    expect(r.dao).toMatchObject({ d1: "sap-co", d7: "mo" });
    expect(r.thiThu).toBe(false);
  });
  it("thi thử chỉ mở khi đạt cả 7 đảo", () => {
    expect(xetMoKhoa(ds(het, [1, 2, 3, 4, 5, 6]), lop).thiThu).toBe(false);
    expect(xetMoKhoa(ds(het, het), lop).thiThu).toBe(true);
    expect(xetMoKhoa(ds([7], [7]), lop).thiThu).toBe(false);
  });
  it("giáo viên tắt khóa hoặc tắt đảo", () => {
    expect(xetMoKhoa(ds(het, []), { ...lop, khoaTuanTu: false }).dao.d5).toBe("mo");
    expect(xetMoKhoa(ds(het, []), { ...lop, daoTat: ["d1"] }).dao).toMatchObject({ d1: "tat", d2: "mo" });
  });
});

describe("lịch ôn 1–3–7 ngày", () => {
  const t = new Date("2027-01-02T00:00:00Z");
  const ngay = (m: Moc | null, dung: boolean) => {
    const r = lichOn(m, dung, t);
    return r && [r.moc, (r.denHan.getTime() - t.getTime()) / 86400000];
  };
  it("sai lần đầu vào mốc 1, đúng thì tiến, sai thì về 1", () => {
    expect(ngay(null, false)).toEqual([1, 1]);
    expect(ngay(1, true)).toEqual([3, 3]);
    expect(ngay(3, true)).toEqual([7, 7]);
    expect(ngay(7, true)).toBeNull();
    expect(ngay(3, false)).toEqual([1, 1]);
    expect(ngay(7, false)).toEqual([1, 1]);
  });
});

it("tiến độ đảo", () => {
  expect(tienDoDao(0, 5, false)).toBe(0);
  expect(tienDoDao(5, 5, false)).toBe(83);
  expect(tienDoDao(5, 5, true)).toBe(100);
  expect(tienDoDao(0, 0, true)).toBe(0);
});
