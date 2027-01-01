import { z } from "zod";
import tho from "../../content/nhan-vat.json";

export const TRANG_THAI_NV = ["chao", "goi-y", "vui", "dong-vien"] as const;
export type TrangThaiNV = (typeof TRANG_THAI_NV)[number];
export const TEN_TRANG_THAI: Record<TrangThaiNV, string> = { chao: "Chào", "goi-y": "Gợi ý", vui: "Vui", "dong-vien": "Động viên" };

const zNhanVat = z.object({
  id: z.string(), ten: z.string(), loai: z.string(), dao: z.string(), net: z.string(),
  giong: z.object({ cao: z.number(), nhanh: z.number() }),
  loiThoai: z.record(z.enum(TRANG_THAI_NV), z.array(z.string()).min(1)),
  /** Thiếu ảnh trạng thái nào thì dùng ảnh "chao". */
  anh: z.object({ chao: z.string(), "goi-y": z.string().optional(), vui: z.string().optional(), "dong-vien": z.string().optional() }),
});
export type NhanVat = z.infer<typeof zNhanVat>;

export const nhanVatGoc: NhanVat[] = z.array(zNhanVat).length(8).parse(tho);

export const timNhanVat = (id: string): NhanVat => nhanVatGoc.find((n) => n.id === id) ?? nhanVatGoc[0]!;
export const laNhanVat = (id: string) => nhanVatGoc.some((n) => n.id === id);
export const anhNhanVat = (n: NhanVat, tt: TrangThaiNV) => n.anh[tt] ?? n.anh.chao;
/** Ảnh không chuyển động, dùng khi làm test và khi in. */
export const anhTinh = (id: string) => `/nhan-vat/${id}-tinh.svg`;
