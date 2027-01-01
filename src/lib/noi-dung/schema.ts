import { z } from "zod";

/* ========== NỘI DUNG GỐC (content/*.json) ========== */
const chu = z.string().trim().min(1);
const phanTram = z.number().min(0).max(100);
const hinh = z.string().regex(/^[a-z0-9-]+$/, "Mã hình chỉ gồm chữ thường, số, gạch ngang");

export const DANG = [
  "chon-mot", "chon-nhieu", "dung-sai", "phan-loai", "sap-xep", "noi-cap", "nhap", "bam-vung",
] as const;
export type Dang = (typeof DANG)[number];
export const TEN_DANG: Record<Dang, string> = {
  "chon-mot": "Chọn một đáp án",
  "chon-nhieu": "Chọn nhiều đáp án",
  "dung-sai": "Đúng/Sai, Có/Không",
  "phan-loai": "Kéo–thả phân loại",
  "sap-xep": "Sắp xếp thứ tự",
  "noi-cap": "Nối cặp",
  nhap: "Nhập đáp án ngắn",
  "bam-vung": "Bấm đúng vùng trên hình",
};

const chung = {
  id: z.string().regex(/^l[1-3]-d[1-7]-(b\d-c\d|t\d{2})$/),
  kyNang: chu,
  doKho: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  de: chu,
  hinh: hinh.optional(),
  /** Mô tả hình; không được làm lộ đáp án. */
  alt: z.string().optional(),
  goiY: chu,
  giaiThich: chu,
};
const luaChon = z.object({ chu, hinh: hinh.optional() });
export const zVung = z.object({ nhan: chu, x: phanTram, y: phanTram, w: phanTram, h: phanTram });

export const zCau = z.discriminatedUnion("dang", [
  z.object({ ...chung, dang: z.literal("chon-mot"), luaChon: z.array(luaChon).min(3).max(5), dapAn: z.number().int().min(0) }),
  z.object({ ...chung, dang: z.literal("chon-nhieu"), luaChon: z.array(luaChon).min(4).max(6), dapAn: z.array(z.number().int().min(0)).min(2) }),
  z.object({ ...chung, dang: z.literal("dung-sai"), kieu: z.enum(["dung-sai", "co-khong"]), nhanDinh: z.array(z.object({ chu, dung: z.boolean() })).min(1).max(4) }),
  z.object({ ...chung, dang: z.literal("phan-loai"), nhom: z.array(chu).min(2).max(3), the: z.array(z.object({ chu, nhom: z.number().int().min(0) })).min(4).max(8) }),
  z.object({ ...chung, dang: z.literal("sap-xep"), buoc: z.array(chu).min(3).max(6) }),
  z.object({ ...chung, dang: z.literal("noi-cap"), cap: z.array(z.object({ trai: chu, phai: chu })).min(3).max(5) }),
  z.object({ ...chung, dang: z.literal("nhap"), chapNhan: z.array(chu).min(1) }),
  z.object({ ...chung, dang: z.literal("bam-vung"), hinh, alt: chu, vung: z.array(zVung).min(3).max(8), dapAn: z.number().int().min(0) }),
]);
export type CauGoc = z.infer<typeof zCau>;

const tieuDe = chu;
export const zThe = z.discriminatedUnion("loai", [
  z.object({ loai: z.literal("khai-niem"), tieuDe, hinh, alt: chu, chu }),
  z.object({ loai: z.literal("lat"), tieuDe, hinh, alt: chu, truoc: chu, sau: chu }),
  z.object({ loai: z.literal("cham"), tieuDe, hinh, alt: chu, chu, diem: z.array(z.object({ nhan: chu, x: phanTram, y: phanTram, chu })).min(2).max(5) }),
  z.object({
    loai: z.literal("so-sanh"), tieuDe,
    trai: z.object({ ten: chu, y: z.array(chu).min(2).max(4) }),
    phai: z.object({ ten: chu, y: z.array(chu).min(2).max(4) }),
  }),
  z.object({
    loai: z.literal("tinh-huong"), tieuDe, hinh, alt: chu, chu,
    luaChon: z.array(z.object({ chu, tot: z.boolean(), phanHoi: chu })).min(2).max(3),
  }),
]);
export type The = z.infer<typeof zThe>;

export const zBaiTapPhieu = z.discriminatedUnion("kieu", [
  z.object({ kieu: z.literal("noi"), de: chu, cap: z.array(z.object({ trai: chu, phai: chu })).min(3).max(6), loiHayGap: chu }),
  /** Chỗ trống viết là ___ trong câu. */
  z.object({ kieu: z.literal("dien"), de: chu, tuChoSan: z.array(chu), cau: z.array(z.object({ chu: chu.includes("___"), dapAn: chu })).min(3), loiHayGap: chu }),
  z.object({ kieu: z.literal("khoanh"), de: chu, cau: z.array(z.object({ chu, luaChon: z.array(chu).min(2).max(4), dapAn: z.number().int().min(0) })).min(2), loiHayGap: chu }),
  z.object({ kieu: z.literal("tinh-huong"), de: chu, tinhHuong: chu, soDong: z.number().int().min(2).max(6), goiYTraLoi: z.array(chu).min(1), loiHayGap: chu }),
]);
export const zPhieu = z.object({ baiTap: z.array(zBaiTapPhieu).min(3) });
export type NoiDungPhieu = z.infer<typeof zPhieu>;

export const zBai = z.object({
  id: z.string().regex(/^l[1-3]-d[1-7]-b\d$/),
  ten: chu,
  hinh,
  ghiNho: z.array(chu).min(2).max(4),
  tuKhoa: z.array(z.object({ tu: chu, nghia: chu })).min(1).max(4),
  the: z.array(zThe).min(5).max(6),
  luyenTap: z.array(zCau),
});
export const zDao = z.object({
  level: z.number().int().min(1).max(3),
  so: z.number().int().min(1).max(7),
  bai: z.array(zBai).min(3).max(5),
  test: z.array(zCau),
  phieu: zPhieu,
});
export type DaoGoc = z.infer<typeof zDao>;

/* ========== BẢN CHỤP khi làm bài ========== */
export type PhuongAn = { id: string; chu: string; hinh?: string };
export type DapAn = { chon: string[] } | { dat: Record<string, string> } | { chu: string[] };

/** Phần được phép gửi xuống trình duyệt trước khi trả lời. */
export type CauCongKhai = {
  dang: Dang;
  de: string;
  hinh?: string;
  alt?: string;
  luaChon?: PhuongAn[];
  /** Số đáp án cần chọn (dạng chọn nhiều). */
  soChon?: number;
  kieu?: "dung-sai" | "co-khong";
  nhanDinh?: PhuongAn[];
  /** Ô đích: nhóm (phân loại), vế trái (nối cặp), ô số (sắp xếp). */
  o?: PhuongAn[];
  theKeo?: PhuongAn[];
  vung?: (z.infer<typeof zVung> & { id: string })[];
};
export type BanChup = CauCongKhai & { cauHoiId: string; kyNang: string; dapAn: DapAn; goiY: string; giaiThich: string };

const ma = z.string().max(20);
export const zTraLoi = z.union([
  z.strictObject({ chon: z.array(ma).max(10) }),
  z.strictObject({ dat: z.record(ma, ma).refine((o) => Object.keys(o).length <= 20) }),
  z.strictObject({ chu: z.string().max(200) }),
]);
export type TraLoi = z.infer<typeof zTraLoi>;

/** Thẻ bài học gửi cho học sinh: tình huống chưa kèm phản hồi. */
export type TheCongKhai =
  | Exclude<The, { loai: "tinh-huong" }>
  | (Omit<Extract<The, { loai: "tinh-huong" }>, "luaChon"> & { luaChon: { chu: string }[] });
