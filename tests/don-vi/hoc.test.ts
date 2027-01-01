import { and, eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { BanChup, TraLoi } from "@/lib/noi-dung/schema";
import { dongDb, layDb } from "@/server/db";
import { baiHoc, cauHoi, cauTraLoi, giaoDichSao, giaoVien, hocSinh, hopOnLai, lop, sticker, the } from "@/server/db/schema";
import * as hoc from "@/server/hoc";
import { bam } from "@/server/ma-hoa";
import { doiTrangThaiCaDao, hocSinhTaiDuoc, napNoiDung, nguonPdf, trangThaiPdf } from "@/server/noi-dung";
import { dangNhapGiaoVien, dangNhapHocSinh, datLaiPin, docPhien, layHocSinh, timLop, type HocSinh } from "@/server/xac-thuc";

let an: HocSinh, binh: HocSinh, gv: string, gvKhac: string;
const D = "l1-d7";
const dung = (b: BanChup): TraLoi => ("chu" in b.dapAn ? { chu: b.dapAn.chu[0]! } : b.dapAn);
const sai = (b: BanChup): TraLoi => ("chu" in b.dapAn ? { chu: "sai" } : "chon" in b.dapAn ? { chon: [] } : { dat: {} });
const cauCua = async (luot: string) => (await layDb()).select().from(cauTraLoi).where(eq(cauTraLoi.luotLamId, luot)).orderBy(cauTraLoi.thuTu);

beforeAll(async () => {
  await napNoiDung();
  const db = await layDb();
  const [a, b] = await db.insert(giaoVien).values([{ email: "a@example.com", ten: "A", matKhauHash: await bam("mat-khau-a-rat-dai") }, { email: "b@example.com", ten: "B", matKhauHash: "x" }]).returning();
  [gv, gvKhac] = [a!.id, b!.id];
  const [l] = await db.insert(lop).values({ giaoVienId: gv, ten: "5A", ma: "LOP5A" }).returning();
  const pinHash = await bam("2580");
  const ds = await db.insert(hocSinh).values([{ lopId: l!.id, ten: "An", pinHash }, { lopId: l!.id, ten: "Bình", pinHash }]).returning();
  an = (await layHocSinh(ds[0]!.id))!;
  binh = (await layHocSinh(ds[1]!.id))!;
});
afterAll(dongDb);

describe("duyệt nội dung", () => {
  it("nội dung mới nạp là Nháp và học sinh không thấy gì", async () => {
    const bd = await hoc.banDo(an, 1);
    expect(bd.dao.every((d) => d.trangThai === "sap-co")).toBe(true);
    await expect(hoc.trangBai(an, `${D}-b1`)).rejects.toMatchObject({ ma: 404 });
    await expect(hoc.batDau(an, "test", D)).rejects.toMatchObject({ ma: 403 });
    await expect(hoc.batDau(an, "luyen-tap", `${D}-b1`)).rejects.toMatchObject({ ma: 404 });
  });
  it("duyệt xong thì thấy; Level chưa mở vẫn bị chặn", async () => {
    await doiTrangThaiCaDao(D, "da-duyet");
    expect((await hoc.banDo(an, 1)).dao[6]!.trangThai).toBe("mo");
    await expect(hoc.banDo(an, 2)).rejects.toMatchObject({ ma: 403 });
  });
  it("thẻ tình huống gửi cho học sinh không kèm phản hồi", async () => {
    const s = JSON.stringify(await hoc.trangBai(an, `${D}-b1`));
    expect(s).not.toContain("phanHoi");
    expect(s).not.toContain('"tot"');
  });
});

describe("luyện tập", () => {
  it("sai lần 1 chỉ có gợi ý, sai lần 2 mới hiện đáp án; câu sai vào hộp ôn", async () => {
    const id = await hoc.batDau(an, "luyen-tap", `${D}-b1`);
    expect(await hoc.batDau(an, "luyen-tap", `${D}-b1`)).toBe(id); // làm tiếp bài dở
    const [c] = await cauCua(id);
    const l1 = await hoc.traLoi(an, id, 0, sai(c!.banChup));
    expect(l1).toMatchObject({ dung: false, xong: false, goiY: c!.banChup.goiY });
    expect(JSON.stringify(l1)).not.toContain("dapAn");
    expect(JSON.stringify(await hoc.layLuotChoEm(an, id))).not.toContain("dapAn");
    const l2 = await hoc.traLoi(an, id, 0, sai(c!.banChup));
    expect(l2).toMatchObject({ dung: false, xong: true, loiGiai: { dapAn: c!.banChup.dapAn } });
    await expect(hoc.traLoi(an, id, 0, dung(c!.banChup))).rejects.toMatchObject({ ma: 409 });
    const db = await layDb();
    const [h] = await db.select().from(hopOnLai).where(and(eq(hopOnLai.hocSinhId, an.id), eq(hopOnLai.cauHoiId, c!.cauHoiId)));
    expect(h!.moc).toBe(1);
  });
  it("gửi hai câu trả lời cùng lúc vẫn chỉ tính đúng số lần", async () => {
    const id = await hoc.batDau(binh, "luyen-tap", `${D}-b2`);
    const [c] = await cauCua(id);
    const r = await Promise.allSettled([1, 2, 3].map(() => hoc.traLoi(binh, id, 0, sai(c!.banChup))));
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(2);
    expect((await cauCua(id))[0]!.soLan).toBe(2);
  });
});

async function hoanThanhBai(hs: HocSinh, bai: string) {
  const r1 = await hoc.xemXongBai(hs, bai);
  const id = await hoc.batDau(hs, "luyen-tap", bai);
  let cuoi: hoc.PhanHoi | undefined;
  for (const c of await cauCua(id)) if (!c.xong) cuoi = await hoc.traLoi(hs, id, c.thuTu, dung(c.banChup));
  return { r1, cuoi };
}
async function lamTest(hs: HocSinh, soSai: number) {
  const id = await hoc.batDau(hs, "test", D);
  for (const c of await cauCua(id)) if (c.thuTu >= soSai) await hoc.traLoi(hs, id, c.thuTu, dung(c.banChup));
  return id;
}

describe("sao, huy hiệu, sticker", () => {
  it("bài học cộng 10 sao đúng một lần", async () => {
    const { r1, cuoi } = await hoanThanhBai(an, `${D}-b1`);
    expect(r1.sao).toBe(0);
    expect(cuoi).toMatchObject({ hetBai: true, thuong: { sao: 10 } });
    expect(await hoc.tongSao(an.id)).toBe(10);
    await hoanThanhBai(an, `${D}-b1`);
    await hoc.xemXongBai(an, `${D}-b1`);
    expect(await hoc.tongSao(an.id)).toBe(10);
  });
  it("test: chưa đạt 0, đạt +20, tuyệt đối +10, làm lại không cộng thêm", async () => {
    const t1 = await lamTest(an, 5); // 10/15 = 66,7%
    await hoc.nopTest(an, t1);
    expect(await hoc.tongSao(an.id)).toBe(10);
    expect((await hoc.banDo(an, 1)).dao[6]!.testDat).toBe(false);
    const t2 = await lamTest(an, 4); // 11/15 = 73%
    await Promise.all([hoc.nopTest(an, t2), hoc.nopTest(an, t2)]);
    expect(await hoc.tongSao(an.id)).toBe(30);
    for (let i = 0; i < 2; i++) await hoc.nopTest(an, await lamTest(an, 0));
    expect(await hoc.tongSao(an.id)).toBe(40);
    await hoc.nopTest(an, await lamTest(an, 15)); // điểm thấp không kéo tụt điểm cao nhất
    expect((await hoc.trangDao(an, D)).test.caoNhat).toBe(100);
  });
  it("xong cả đảo thì nhận sticker đúng một lần", async () => {
    const db = await layDb();
    const dem = async () => (await db.select().from(sticker).where(eq(sticker.hocSinhId, an.id))).map((x) => x.nhanVat);
    expect(await dem()).toEqual([]);
    for (const n of [2, 3, 4, 5]) await hoanThanhBai(an, `${D}-b${n}`);
    expect(await dem()).toEqual(["khien"]);
    expect((await hoc.banDo(an, 1)).dao[6]!.phanTram).toBe(100);
    await hoanThanhBai(an, `${D}-b5`);
    expect(await dem()).toEqual(["khien"]);
    expect(await db.select().from(giaoDichSao).where(eq(giaoDichSao.hocSinhId, an.id))).toHaveLength(7);
  });
});

describe("test không lộ đáp án trước khi nộp", () => {
  it("trước nộp: không đáp án, không đúng/sai; sau nộp: có", async () => {
    const id = await lamTest(binh, 3);
    const truoc = await hoc.layLuotChoEm(binh, id);
    const s = JSON.stringify(truoc);
    for (const k of ["dapAn", "giaiThich", "goiY", "loiGiai"]) expect(s).not.toContain(k);
    expect(truoc.cau.every((c) => c.dung === null)).toBe(true);
    const [c] = await cauCua(id);
    expect(await hoc.traLoi(binh, id, 0, sai(c!.banChup))).toEqual({ loai: "test", daLuu: true });
    await hoc.nopTest(binh, id);
    const sau = await hoc.layLuotChoEm(binh, id);
    expect(sau.cau.every((x) => x.loiGiai)).toBe(true);
    expect(sau.soDung).toBe(12);
    await expect(hoc.traLoi(binh, id, 0, dung(c!.banChup))).rejects.toMatchObject({ ma: 409 });
  });
  it("không xem hay sửa được bài của bạn khác", async () => {
    const id = await hoc.batDau(binh, "test", D);
    await expect(hoc.layLuotChoEm(an, id)).rejects.toMatchObject({ ma: 404 });
    await expect(hoc.traLoi(an, id, 0, { chu: "x" })).rejects.toMatchObject({ ma: 404 });
    await expect(hoc.nopTest(an, id)).rejects.toMatchObject({ ma: 404 });
    await expect(hoc.layLuotChoEm(an, "khong-phai-uuid")).rejects.toMatchObject({ ma: 404 });
  });
});

describe("nạp lại nội dung", () => {
  it("chạy lại không đổi gì, không ghi đè mục đã sửa trên web, giữ bản chụp cũ", async () => {
    expect(await napNoiDung()).toMatchObject({ them: 0, sua: 0 });
    const db = await layDb();
    const id = `${D}-t01`, id2 = `${D}-t02`;
    await db.update(cauHoi).set({ hash: "cu", suaTrenWeb: true, kyNang: "Thầy cô sửa" }).where(eq(cauHoi.id, id));
    await db.update(cauHoi).set({ hash: "cu" }).where(eq(cauHoi.id, id2));
    expect(await napNoiDung()).toMatchObject({ them: 0, sua: 1 });
    const ds = await db.select().from(cauHoi).where(eq(cauHoi.mucDich, "test"));
    expect(ds.find((c) => c.id === id)).toMatchObject({ kyNang: "Thầy cô sửa", trangThai: "da-duyet" });
    expect(ds.find((c) => c.id === id2)!.trangThai).toBe("nhap"); // nội dung mới phải duyệt lại
    expect(await db.select().from(the).where(eq(the.baiHocId, `${D}-b1`))).toHaveLength(6);
  });
});

describe("PDF", () => {
  it("học sinh không bao giờ tải được đáp án; đổi nội dung thì báo tạo lại", async () => {
    await doiTrangThaiCaDao(D, "da-duyet");
    const db = await layDb();
    const { filePdf } = await import("@/server/db/schema");
    for (const loai of ["ly-thuyet", "phieu", "dap-an"] as const) {
      const n = (await nguonPdf(D, loai))!;
      await db.insert(filePdf).values({ id: `${D}-${loai}`, daoId: D, loai, khoaLuu: "x.pdf", hashNguon: n.hash, kichThuoc: 1, soTrang: 1 });
    }
    const tt = async () => Object.fromEntries((await trangThaiPdf(D)).map((p) => [p.loai, [hocSinhTaiDuoc(p), p.canTaoLai]]));
    expect(await tt()).toEqual({ "ly-thuyet": [true, false], phieu: [true, false], "dap-an": [false, false] });
    await db.update(baiHoc).set({ ten: "Tên mới" }).where(eq(baiHoc.id, `${D}-b1`));
    expect((await tt())["ly-thuyet"]).toEqual([false, true]);
  });
});

describe("đăng nhập", () => {
  it("PIN đúng/sai, phiên đúng vai trò, khóa sau 5 lần sai", async () => {
    expect((await timLop(" lop5a ", "ip1")).ok).toBe(true);
    expect((await timLop("KHONGCO", "ip1")).ok).toBe(false);
    const ok = await dangNhapHocSinh("LOP5A", an.id, "2580", "ip1");
    expect(ok.ok && (await docPhien(ok.ma))).toEqual({ vaiTro: "hoc-sinh", nguoiId: an.id });
    expect((await dangNhapHocSinh("LOPKHAC", an.id, "2580", "ip1")).ok).toBe(false);
    const ds = await Promise.all(Array.from({ length: 8 }, () => dangNhapHocSinh("LOP5A", binh.id, "0000", "ip2")));
    expect(ds.every((d) => !d.ok)).toBe(true);
    expect(await dangNhapHocSinh("LOP5A", binh.id, "2580", "ip3")).toMatchObject({ ok: false, loi: expect.stringContaining("15 phút") });
  });
  it("giáo viên của lớp đặt lại PIN được, giáo viên khác thì không", async () => {
    expect(await datLaiPin(gvKhac, binh.id, "1470")).toBe(false);
    expect(await datLaiPin(gv, binh.id, "1470")).toBe(true);
    expect((await dangNhapHocSinh("LOP5A", binh.id, "1470", "ip3")).ok).toBe(true);
  });
  it("giáo viên: sai mật khẩu, email lạ, và giới hạn số lần", async () => {
    expect((await dangNhapGiaoVien("A@example.com", "mat-khau-a-rat-dai", "ip4")).ok).toBe(true);
    for (let i = 0; i < 8; i++) expect((await dangNhapGiaoVien("a@example.com", "sai", "ip4")).ok).toBe(false);
    expect((await dangNhapGiaoVien("a@example.com", "mat-khau-a-rat-dai", "ip4")).ok).toBe(false);
    expect((await dangNhapGiaoVien("la@example.com", "gi-do", "ip5")).ok).toBe(false);
  });
});
