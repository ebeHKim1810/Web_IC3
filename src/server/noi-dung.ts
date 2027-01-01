import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { and, asc, eq, inArray } from "drizzle-orm";
import { kiemTraDao } from "@/lib/noi-dung/kiem-tra";
import type { DaoGoc } from "@/lib/noi-dung/schema";
import { layDb, type Db } from "./db";
import { baiHoc, cauHoi, dao, filePdf, phieu, the, type TrangThai } from "./db/schema";
import { sha256 } from "./ma-hoa";

/* ---------- Đọc file gốc ---------- */
export const coHinh = (ma: string) => existsSync(path.join(process.cwd(), "public", "hinh", `${ma}.svg`));

export function docFileNoiDung(): { file: string; dao?: DaoGoc; loi: string[] }[] {
  const goc = path.join(process.cwd(), "content");
  return [1, 2, 3].flatMap((lv) => {
    const tm = path.join(goc, `level-${lv}`);
    if (!existsSync(tm)) return [];
    return readdirSync(tm).filter((f) => f.endsWith(".json")).sort().map((f) => {
      const file = `content/level-${lv}/${f}`;
      let tho: unknown;
      try {
        tho = JSON.parse(readFileSync(path.join(tm, f), "utf8"));
      } catch (e) {
        return { file, loi: [`không đọc được JSON: ${(e as Error).message}`] };
      }
      const kq = kiemTraDao(tho, coHinh);
      if (kq.dao && f !== `dao-${kq.dao.so}.json`) kq.loi.push("tên file không khớp số đảo");
      if (kq.dao && kq.dao.level !== lv) kq.loi.push("Level trong file không khớp thư mục");
      return { file, ...kq };
    });
  });
}

/* ---------- Nạp vào database ---------- */
type BangNoiDung = typeof baiHoc | typeof cauHoi | typeof phieu;

/** Mục mới → thêm. Mục đã sửa trên web → giữ nguyên. Mục gốc thay đổi → cập nhật và về Nháp để duyệt lại. */
async function canGhi(db: Db, bang: BangNoiDung, id: string, hash: string): Promise<"them" | "sua" | "giu"> {
  const [cu] = await db.select({ hash: bang.hash, sua: bang.suaTrenWeb }).from(bang).where(eq(bang.id, id));
  if (!cu) return "them";
  return cu.sua || cu.hash === hash ? "giu" : "sua";
}

export async function napNoiDung(): Promise<{ them: number; sua: number; giu: number }> {
  const file = docFileNoiDung();
  const loi = file.flatMap((f) => f.loi.map((l) => `${f.file}: ${l}`));
  if (loi.length) throw new Error(`Nội dung còn lỗi, chưa nạp gì cả:\n${loi.join("\n")}`);
  const khung = JSON.parse(readFileSync(path.join(process.cwd(), "content", "dao.json"), "utf8")) as { so: number; ten: string; nhanVat: string; moTa: string }[];
  const dem = { them: 0, sua: 0, giu: 0 };
  const db = await layDb();
  await db.transaction(async (tx) => {
    for (const level of [1, 2, 3]) for (const k of khung) {
      await tx.insert(dao).values({ id: `l${level}-d${k.so}`, level, ...k })
        .onConflictDoUpdate({ target: dao.id, set: { ten: k.ten, moTa: k.moTa, nhanVat: k.nhanVat } });
    }
    for (const { dao: d } of file) {
      if (!d) continue;
      const daoId = `l${d.level}-d${d.so}`;
      for (const [i, b] of d.bai.entries()) {
        const { luyenTap: _, the: dsThe, ...bai } = b;
        void _;
        const hash = sha256(JSON.stringify({ i, bai, dsThe }));
        const viec = await canGhi(tx, baiHoc, b.id, hash);
        dem[viec]++;
        if (viec !== "giu") {
          const gt = { ...bai, daoId, thuTu: i, hash, trangThai: "nhap" as const, suaLuc: new Date() };
          await tx.insert(baiHoc).values(gt).onConflictDoUpdate({ target: baiHoc.id, set: gt });
          await tx.delete(the).where(eq(the.baiHocId, b.id));
          await tx.insert(the).values(dsThe.map((noiDung, j) => ({ id: `${b.id}-the${j + 1}`, baiHocId: b.id, thuTu: j, noiDung })));
        }
      }
      const cau = [
        ...d.bai.flatMap((b) => b.luyenTap.map((c, i) => ({ c, i, baiHocId: b.id, mucDich: "luyen-tap" as const }))),
        ...d.test.map((c, i) => ({ c, i, baiHocId: null, mucDich: "test" as const })),
      ];
      for (const { c, i, baiHocId, mucDich } of cau) {
        const hash = sha256(JSON.stringify({ i, c }));
        const viec = await canGhi(tx, cauHoi, c.id, hash);
        dem[viec]++;
        if (viec === "giu") continue;
        const gt = {
          id: c.id, daoId, baiHocId, mucDich, thuTu: i, dang: c.dang, kyNang: c.kyNang, doKho: c.doKho,
          noiDung: c, hash, trangThai: "nhap" as const, suaLuc: new Date(),
        };
        await tx.insert(cauHoi).values(gt).onConflictDoUpdate({ target: cauHoi.id, set: gt });
      }
      const hash = sha256(JSON.stringify(d.phieu));
      const viec = await canGhi(tx, phieu, `${daoId}-phieu`, hash);
      dem[viec]++;
      if (viec !== "giu") {
        const gt = { id: `${daoId}-phieu`, daoId, noiDung: d.phieu, hash, trangThai: "nhap" as const, suaLuc: new Date() };
        await tx.insert(phieu).values(gt).onConflictDoUpdate({ target: phieu.id, set: gt });
      }
    }
  });
  return dem;
}

/* ---------- Duyệt ---------- */
export type LoaiMuc = "bai" | "cau" | "phieu";
const BANG = { bai: baiHoc, cau: cauHoi, phieu } as const;

export async function doiTrangThai(loai: LoaiMuc, ids: string[], trangThai: TrangThai) {
  if (!ids.length) return;
  const db = await layDb();
  const b = BANG[loai];
  await db.update(b).set({ trangThai }).where(inArray(b.id, ids));
}

export async function doiTrangThaiCaDao(daoId: string, trangThai: TrangThai) {
  const db = await layDb();
  await db.transaction(async (tx) => {
    for (const b of Object.values(BANG)) await tx.update(b).set({ trangThai }).where(eq(b.daoId, daoId));
  });
}

export async function tatCaDao() {
  const db = await layDb();
  const ds = await db.select().from(dao).orderBy(asc(dao.level), asc(dao.so));
  const muc = (await Promise.all(Object.values(BANG).map((b) => db.select({ daoId: b.daoId, tt: b.trangThai }).from(b)))).flat();
  return ds.map((d) => {
    const m = muc.filter((x) => x.daoId === d.id);
    return { ...d, tong: m.length, duyet: m.filter((x) => x.tt === "da-duyet").length };
  });
}

export async function noiDungDao(daoId: string) {
  const db = await layDb();
  const d = await db.query.dao.findFirst({ where: eq(dao.id, daoId) });
  if (!d) return null;
  const bai = await db.select().from(baiHoc).where(eq(baiHoc.daoId, daoId)).orderBy(asc(baiHoc.thuTu));
  const dsThe = bai.length ? await db.select().from(the).where(inArray(the.baiHocId, bai.map((b) => b.id))).orderBy(asc(the.thuTu)) : [];
  const cau = await db.select().from(cauHoi).where(eq(cauHoi.daoId, daoId)).orderBy(asc(cauHoi.thuTu));
  const [p] = await db.select().from(phieu).where(eq(phieu.daoId, daoId));
  return { dao: d, bai: bai.map((b) => ({ ...b, the: dsThe.filter((t) => t.baiHocId === b.id) })), cau, phieu: p ?? null };
}

/* ---------- PDF ---------- */
export const LOAI_PDF = ["ly-thuyet", "phieu", "dap-an"] as const;
export type LoaiPdf = (typeof LOAI_PDF)[number];
export const TEN_PDF: Record<LoaiPdf, string> = { "ly-thuyet": "Lý thuyết", phieu: "Phiếu bài tập", "dap-an": "Đáp án" };
/** Tăng số này khi đổi mẫu in, để trang giáo viên báo "PDF cần tạo lại". */
const MAU_IN = 1;

export async function nguonPdf(daoId: string, loai: LoaiPdf) {
  const db = await layDb();
  const [d] = await db.select().from(dao).where(eq(dao.id, daoId));
  if (!d) return null;
  if (loai === "ly-thuyet") {
    const bai = await db.select({ ten: baiHoc.ten, hinh: baiHoc.hinh, ghiNho: baiHoc.ghiNho, tuKhoa: baiHoc.tuKhoa, tt: baiHoc.trangThai })
      .from(baiHoc).where(and(eq(baiHoc.daoId, daoId), eq(baiHoc.an, false))).orderBy(asc(baiHoc.thuTu));
    if (!bai.length) return null;
    const nd = bai.map(({ tt: _, ...b }) => (void _, b));
    return { dao: d, loai, bai: nd, phieu: null, daDuyet: bai.every((b) => b.tt === "da-duyet"), hash: sha256(JSON.stringify([MAU_IN, d.ten, nd])) };
  }
  const [p] = await db.select().from(phieu).where(and(eq(phieu.daoId, daoId), eq(phieu.an, false)));
  if (!p) return null;
  return { dao: d, loai, bai: null, phieu: p.noiDung, daDuyet: p.trangThai === "da-duyet", hash: sha256(JSON.stringify([MAU_IN, d.ten, loai, p.noiDung])) };
}

export type TrangThaiPdf = { id: string; loai: LoaiPdf; file: typeof filePdf.$inferSelect | null; canTaoLai: boolean; daDuyet: boolean };

export async function trangThaiPdf(daoId: string): Promise<TrangThaiPdf[]> {
  const db = await layDb();
  const file = await db.select().from(filePdf).where(eq(filePdf.daoId, daoId));
  const kq: TrangThaiPdf[] = [];
  for (const loai of LOAI_PDF) {
    const n = await nguonPdf(daoId, loai);
    if (!n) continue;
    const f = file.find((x) => x.loai === loai) ?? null;
    kq.push({ id: `${daoId}-${loai}`, loai, file: f, canTaoLai: f?.hashNguon !== n.hash, daDuyet: n.daDuyet });
  }
  return kq;
}

/** Học sinh chỉ tải được file không phải đáp án, đúng bản mới nhất và nội dung đã duyệt hết. */
export const hocSinhTaiDuoc = (p: TrangThaiPdf) => p.loai !== "dap-an" && p.file !== null && !p.canTaoLai && p.daDuyet;
