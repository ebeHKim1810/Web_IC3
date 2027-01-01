import { sql } from "drizzle-orm";
import {
  boolean, index, integer, jsonb, pgTable, primaryKey, text, timestamp, uniqueIndex, uuid,
} from "drizzle-orm/pg-core";
import type { BanChup, CauGoc, NoiDungPhieu, The, TraLoi } from "@/lib/noi-dung/schema";

const gio = (ten: string) => timestamp(ten, { withTimezone: true });
const taoLuc = () => gio("tao_luc").notNull().defaultNow();

/* ---------- Người dùng ---------- */
export const giaoVien = pgTable("giao_vien", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  ten: text("ten").notNull(),
  matKhauHash: text("mat_khau_hash").notNull(),
  taoLuc: taoLuc(),
});

export const lop = pgTable("lop", {
  id: uuid("id").primaryKey().defaultRandom(),
  giaoVienId: uuid("giao_vien_id").notNull().references(() => giaoVien.id),
  ten: text("ten").notNull(),
  ma: text("ma").notNull().unique(),
  levelMo: jsonb("level_mo").$type<number[]>().notNull().default(sql`'[1]'::jsonb`),
  khoaTuanTu: boolean("khoa_tuan_tu").notNull().default(true),
  daoTat: jsonb("dao_tat").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  testTat: jsonb("test_tat").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  taoLuc: taoLuc(),
});

export const hocSinh = pgTable("hoc_sinh", {
  id: uuid("id").primaryKey().defaultRandom(),
  lopId: uuid("lop_id").notNull().references(() => lop.id),
  ten: text("ten").notNull(),
  avatar: text("avatar").notNull().default("bip"),
  pinHash: text("pin_hash").notNull(),
  taoLuc: taoLuc(),
}, (t) => [uniqueIndex("hoc_sinh_lop_ten").on(t.lopId, t.ten)]);

/** id là SHA-256 của mã trong cookie, nên lộ database cũng không lấy được phiên. */
export const phien = pgTable("phien", {
  id: text("id").primaryKey(),
  vaiTro: text("vai_tro").$type<"hoc-sinh" | "giao-vien">().notNull(),
  nguoiId: uuid("nguoi_id").notNull(),
  hetHan: gio("het_han").notNull(),
  taoLuc: taoLuc(),
}, (t) => [index("phien_nguoi").on(t.nguoiId)]);

export const nhapSai = pgTable("nhap_sai", {
  khoa: text("khoa").primaryKey(),
  soLan: integer("so_lan").notNull(),
  batDau: gio("bat_dau").notNull(),
});

/* ---------- Nội dung ---------- */
export type TrangThai = "nhap" | "da-duyet";

export const dao = pgTable("dao", {
  id: text("id").primaryKey(),
  level: integer("level").notNull(),
  so: integer("so").notNull(),
  ten: text("ten").notNull(),
  moTa: text("mo_ta").notNull(),
  nhanVat: text("nhan_vat").notNull(),
}, (t) => [uniqueIndex("dao_level_so").on(t.level, t.so)]);

const quanLyNoiDung = () => ({
  trangThai: text("trang_thai").$type<TrangThai>().notNull().default("nhap"),
  an: boolean("an").notNull().default(false),
  suaTrenWeb: boolean("sua_tren_web").notNull().default(false),
  /** Dấu vân tay nội dung gốc ở lần seed gần nhất. */
  hash: text("hash").notNull(),
  suaLuc: gio("sua_luc").notNull().defaultNow(),
});

export const baiHoc = pgTable("bai_hoc", {
  id: text("id").primaryKey(),
  daoId: text("dao_id").notNull().references(() => dao.id),
  thuTu: integer("thu_tu").notNull(),
  ten: text("ten").notNull(),
  hinh: text("hinh").notNull(),
  ghiNho: jsonb("ghi_nho").$type<string[]>().notNull(),
  tuKhoa: jsonb("tu_khoa").$type<{ tu: string; nghia: string }[]>().notNull(),
  ...quanLyNoiDung(),
}, (t) => [index("bai_hoc_dao").on(t.daoId)]);

export const the = pgTable("the", {
  id: text("id").primaryKey(),
  baiHocId: text("bai_hoc_id").notNull().references(() => baiHoc.id, { onDelete: "cascade" }),
  thuTu: integer("thu_tu").notNull(),
  noiDung: jsonb("noi_dung").$type<The>().notNull(),
}, (t) => [index("the_bai").on(t.baiHocId)]);

export const cauHoi = pgTable("cau_hoi", {
  id: text("id").primaryKey(),
  daoId: text("dao_id").notNull().references(() => dao.id),
  baiHocId: text("bai_hoc_id").references(() => baiHoc.id),
  mucDich: text("muc_dich").$type<"luyen-tap" | "test">().notNull(),
  thuTu: integer("thu_tu").notNull(),
  dang: text("dang").notNull(),
  kyNang: text("ky_nang").notNull(),
  doKho: integer("do_kho").notNull(),
  noiDung: jsonb("noi_dung").$type<CauGoc>().notNull(),
  ...quanLyNoiDung(),
}, (t) => [index("cau_hoi_dao").on(t.daoId), index("cau_hoi_bai").on(t.baiHocId)]);

export const phieu = pgTable("phieu", {
  id: text("id").primaryKey(),
  daoId: text("dao_id").notNull().references(() => dao.id),
  noiDung: jsonb("noi_dung").$type<NoiDungPhieu>().notNull(),
  ...quanLyNoiDung(),
});

/* ---------- Làm bài ---------- */
export const luotLam = pgTable("luot_lam", {
  id: uuid("id").primaryKey().defaultRandom(),
  hocSinhId: uuid("hoc_sinh_id").notNull().references(() => hocSinh.id, { onDelete: "cascade" }),
  loai: text("loai").$type<"luyen-tap" | "test">().notNull(),
  daoId: text("dao_id").notNull().references(() => dao.id),
  baiHocId: text("bai_hoc_id").references(() => baiHoc.id),
  batDau: gio("bat_dau").notNull().defaultNow(),
  /** Chỉ dùng cho bài có giới hạn giờ (thi thử, giai đoạn 3). */
  hetGio: gio("het_gio"),
  nopLuc: gio("nop_luc"),
  soDung: integer("so_dung"),
  tong: integer("tong").notNull(),
  /** Phần thưởng của lượt này, để tải lại trang kết quả vẫn thấy đúng. */
  thuong: jsonb("thuong").$type<{ sao: number; sticker: boolean }>(),
}, (t) => [index("luot_hoc_sinh").on(t.hocSinhId, t.daoId)]);

export const cauTraLoi = pgTable("cau_tra_loi", {
  id: uuid("id").primaryKey().defaultRandom(),
  luotLamId: uuid("luot_lam_id").notNull().references(() => luotLam.id, { onDelete: "cascade" }),
  /** Không đặt khóa ngoại: lịch sử vẫn còn khi câu hỏi bị gỡ. */
  cauHoiId: text("cau_hoi_id").notNull(),
  thuTu: integer("thu_tu").notNull(),
  banChup: jsonb("ban_chup").$type<BanChup>().notNull(),
  traLoi: jsonb("tra_loi").$type<TraLoi>(),
  /** Mọi lần trả lời, kể cả lần sai đầu, để thống kê "câu hay sai". */
  cacLan: jsonb("cac_lan").$type<TraLoi[]>().notNull().default(sql`'[]'::jsonb`),
  soLan: integer("so_lan").notNull().default(0),
  dung: boolean("dung"),
  xong: boolean("xong").notNull().default(false),
  luc: gio("luc"),
}, (t) => [uniqueIndex("tra_loi_luot_thu_tu").on(t.luotLamId, t.thuTu), index("tra_loi_cau").on(t.cauHoiId)]);

export const tienDoBai = pgTable("tien_do_bai", {
  hocSinhId: uuid("hoc_sinh_id").notNull().references(() => hocSinh.id, { onDelete: "cascade" }),
  baiHocId: text("bai_hoc_id").notNull().references(() => baiHoc.id),
  xemXongLuc: gio("xem_xong_luc"),
  luyenXongLuc: gio("luyen_xong_luc"),
}, (t) => [primaryKey({ columns: [t.hocSinhId, t.baiHocId] })]);

export const tienDoDao = pgTable("tien_do_dao", {
  hocSinhId: uuid("hoc_sinh_id").notNull().references(() => hocSinh.id, { onDelete: "cascade" }),
  daoId: text("dao_id").notNull().references(() => dao.id),
  phanTramCaoNhat: integer("phan_tram_cao_nhat").notNull().default(0),
}, (t) => [primaryKey({ columns: [t.hocSinhId, t.daoId] })]);

export const hopOnLai = pgTable("hop_on_lai", {
  hocSinhId: uuid("hoc_sinh_id").notNull().references(() => hocSinh.id, { onDelete: "cascade" }),
  cauHoiId: text("cau_hoi_id").notNull().references(() => cauHoi.id),
  moc: integer("moc").notNull(),
  denHan: gio("den_han").notNull(),
}, (t) => [primaryKey({ columns: [t.hocSinhId, t.cauHoiId] })]);

/* ---------- Thưởng ---------- */
export const giaoDichSao = pgTable("giao_dich_sao", {
  id: uuid("id").primaryKey().defaultRandom(),
  hocSinhId: uuid("hoc_sinh_id").notNull().references(() => hocSinh.id, { onDelete: "cascade" }),
  so: integer("so").notNull(),
  /** Ví dụ "bai:l1-d7-b1". Duy nhất theo học sinh nên không thể cộng hai lần. */
  khoa: text("khoa").notNull(),
  lyDo: text("ly_do").notNull(),
  taoLuc: taoLuc(),
}, (t) => [uniqueIndex("sao_khong_trung").on(t.hocSinhId, t.khoa)]);

export const huyHieu = pgTable("huy_hieu", {
  hocSinhId: uuid("hoc_sinh_id").notNull().references(() => hocSinh.id, { onDelete: "cascade" }),
  ma: text("ma").notNull(),
  taoLuc: taoLuc(),
}, (t) => [primaryKey({ columns: [t.hocSinhId, t.ma] })]);

export const sticker = pgTable("sticker", {
  hocSinhId: uuid("hoc_sinh_id").notNull().references(() => hocSinh.id, { onDelete: "cascade" }),
  nhanVat: text("nhan_vat").notNull(),
  taoLuc: taoLuc(),
}, (t) => [primaryKey({ columns: [t.hocSinhId, t.nhanVat] })]);

/* ---------- Khác ---------- */
/** Chỉ lưu phần giáo viên đổi; phần còn lại lấy từ content/nhan-vat.json. */
export const nhanVat = pgTable("nhan_vat", {
  id: text("id").primaryKey(),
  ten: text("ten"),
  loiThoai: jsonb("loi_thoai").$type<Record<string, string[]>>(),
  anh: jsonb("anh").$type<Record<string, string>>(),
});

export const filePdf = pgTable("file_pdf", {
  /** Ví dụ "l1-d7-ly-thuyet". */
  id: text("id").primaryKey(),
  daoId: text("dao_id").notNull().references(() => dao.id),
  loai: text("loai").$type<"ly-thuyet" | "phieu" | "dap-an">().notNull(),
  khoaLuu: text("khoa_luu").notNull(),
  hashNguon: text("hash_nguon").notNull(),
  kichThuoc: integer("kich_thuoc").notNull(),
  soTrang: integer("so_trang").notNull(),
  taoLuc: taoLuc(),
});

export const caiDat = pgTable("cai_dat", {
  khoa: text("khoa").primaryKey(),
  giaTri: jsonb("gia_tri").notNull(),
});
