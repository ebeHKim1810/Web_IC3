import { and, asc, desc, eq, gt, inArray, isNull, sql } from "drizzle-orm";
import { cham, chupCau, congKhai, hopLe, tron } from "@/lib/cham";
import {
  datTest, lichOn, phanTram, SAO, tienDoDao as tinhTienDo, xetMoKhoa, type Moc, type TrangThaiDao,
} from "@/lib/luat";
import type { CauCongKhai, DapAn, TheCongKhai, TraLoi } from "@/lib/noi-dung/schema";
import { layDb, type Db } from "./db";
import {
  baiHoc, cauHoi, cauTraLoi, dao, giaoDichSao, hopOnLai, huyHieu, luotLam, sticker, the, tienDoBai, tienDoDao,
} from "./db/schema";
import { laUuid, type HocSinh } from "./xac-thuc";

/** Lỗi có lời nhắn hiện được cho học sinh. */
export class LoiHoc extends Error {
  constructor(public ma: 400 | 403 | 404 | 409, loi: string) {
    super(loi);
  }
}
const KHONG_THAY = () => new LoiHoc(404, "Không tìm thấy trang này.");

/** Nội dung học sinh được thấy: đã duyệt và không bị ẩn. */
const baiThay = and(eq(baiHoc.trangThai, "da-duyet"), eq(baiHoc.an, false));
const cauThay = and(eq(cauHoi.trangThai, "da-duyet"), eq(cauHoi.an, false));
/** Ít câu hơn mức này thì chưa mở test cuối đảo. */
export const SO_CAU_TEST_TOI_THIEU = 5;

export type DaoCuaEm = {
  id: string; so: number; ten: string; moTa: string; nhanVat: string;
  trangThai: TrangThaiDao; phanTram: number; testDat: boolean;
};

export async function banDo(hs: HocSinh, level: number): Promise<{ dao: DaoCuaEm[]; thiThu: boolean }> {
  if (!hs.lop.levelMo.includes(level)) throw new LoiHoc(403, "Level này chưa mở cho lớp em.");
  const db = await layDb();
  const ds = await db.select().from(dao).where(eq(dao.level, level)).orderBy(asc(dao.so));
  const ids = ds.map((d) => d.id);
  if (!ids.length) return { dao: [], thiThu: false };
  const bai = await db.select({ daoId: baiHoc.daoId, xem: tienDoBai.xemXongLuc, luyen: tienDoBai.luyenXongLuc })
    .from(baiHoc)
    .leftJoin(tienDoBai, and(eq(tienDoBai.baiHocId, baiHoc.id), eq(tienDoBai.hocSinhId, hs.id)))
    .where(and(inArray(baiHoc.daoId, ids), baiThay));
  const td = await db.select().from(tienDoDao).where(and(eq(tienDoDao.hocSinhId, hs.id), inArray(tienDoDao.daoId, ids)));

  const tt = ds.map((d) => {
    const b = bai.filter((x) => x.daoId === d.id);
    const dat = (td.find((x) => x.daoId === d.id)?.phanTramCaoNhat ?? 0) >= 70;
    return { d, dat, tong: b.length, xong: b.filter((x) => x.xem && x.luyen).length };
  });
  const mo = xetMoKhoa(tt.map((x) => ({ id: x.d.id, coNoiDung: x.tong > 0, dat: x.dat })), hs.lop);
  return {
    dao: tt.map(({ d, dat, tong, xong }) => ({
      id: d.id, so: d.so, ten: d.ten, moTa: d.moTa, nhanVat: d.nhanVat,
      trangThai: mo.dao[d.id]!, testDat: dat, phanTram: tinhTienDo(xong, tong, dat),
    })),
    thiThu: mo.thiThu,
  };
}

/** Kiểm tra học sinh được vào đảo này không. Mọi đường vào nội dung đều đi qua đây. */
async function canVaoDao(hs: HocSinh, daoId: string): Promise<DaoCuaEm & { level: number }> {
  const db = await layDb();
  const d = await db.query.dao.findFirst({ where: eq(dao.id, daoId) });
  if (!d) throw KHONG_THAY();
  const em = (await banDo(hs, d.level)).dao.find((x) => x.id === daoId)!;
  if (em.trangThai !== "mo") throw new LoiHoc(403, "Đảo này chưa mở. Em hoàn thành đảo trước nhé!");
  return { ...em, level: d.level };
}

export async function trangDao(hs: HocSinh, daoId: string) {
  const d = await canVaoDao(hs, daoId);
  const db = await layDb();
  const bai = await db.select({
    id: baiHoc.id, ten: baiHoc.ten, hinh: baiHoc.hinh, xem: tienDoBai.xemXongLuc, luyen: tienDoBai.luyenXongLuc,
  }).from(baiHoc)
    .leftJoin(tienDoBai, and(eq(tienDoBai.baiHocId, baiHoc.id), eq(tienDoBai.hocSinhId, hs.id)))
    .where(and(eq(baiHoc.daoId, daoId), baiThay)).orderBy(asc(baiHoc.thuTu));
  const cau = await db.select({ bai: cauHoi.baiHocId, mucDich: cauHoi.mucDich, so: sql<number>`count(*)::int` })
    .from(cauHoi).where(and(eq(cauHoi.daoId, daoId), cauThay)).groupBy(cauHoi.baiHocId, cauHoi.mucDich);
  const [td] = await db.select().from(tienDoDao).where(and(eq(tienDoDao.hocSinhId, hs.id), eq(tienDoDao.daoId, daoId)));
  const soTest = cau.find((c) => c.mucDich === "test")?.so ?? 0;
  return {
    dao: d,
    bai: bai.map((b) => ({
      id: b.id, ten: b.ten, hinh: b.hinh, xemXong: !!b.xem, xong: !!b.xem && !!b.luyen,
      coLuyenTap: cau.some((c) => c.bai === b.id && c.mucDich === "luyen-tap"),
    })),
    test: { mo: soTest >= SO_CAU_TEST_TOI_THIEU && !hs.lop.testTat.includes(daoId), soCau: soTest, caoNhat: td?.phanTramCaoNhat ?? null },
  };
}

async function canVaoBai(hs: HocSinh, baiId: string) {
  const db = await layDb();
  const [b] = await db.select().from(baiHoc).where(and(eq(baiHoc.id, baiId), baiThay));
  if (!b) throw KHONG_THAY();
  return { bai: b, dao: await canVaoDao(hs, b.daoId) };
}

export async function trangBai(hs: HocSinh, baiId: string) {
  const { bai, dao: d } = await canVaoBai(hs, baiId);
  const db = await layDb();
  const ds = await db.select().from(the).where(eq(the.baiHocId, baiId)).orderBy(asc(the.thuTu));
  const [co] = await db.select({ id: cauHoi.id }).from(cauHoi)
    .where(and(eq(cauHoi.baiHocId, baiId), eq(cauHoi.mucDich, "luyen-tap"), cauThay)).limit(1);
  return {
    bai: { id: bai.id, ten: bai.ten, ghiNho: bai.ghiNho }, dao: d, coLuyenTap: !!co,
    the: ds.map(({ id, noiDung: n }): { id: string; noiDung: TheCongKhai } => ({
      id, noiDung: n.loai === "tinh-huong" ? { ...n, luaChon: n.luaChon.map(({ chu }) => ({ chu })) } : n,
    })),
  };
}

export async function chonTinhHuong(hs: HocSinh, theId: string, chon: number) {
  const db = await layDb();
  const t = await db.query.the.findFirst({ where: eq(the.id, theId) });
  if (!t || t.noiDung.loai !== "tinh-huong") throw KHONG_THAY();
  await canVaoBai(hs, t.baiHocId);
  const l = t.noiDung.luaChon[chon];
  if (!l) throw KHONG_THAY();
  return { tot: l.tot, phanHoi: l.phanHoi };
}

/* ---------- Thưởng ---------- */
async function congSao(db: Db, hocSinhId: string, khoa: string, so: number, lyDo: string) {
  const r = await db.insert(giaoDichSao).values({ hocSinhId, khoa, so, lyDo }).onConflictDoNothing().returning({ so: giaoDichSao.so });
  return r[0]?.so ?? 0;
}

/** Xong mọi bài và đạt test thì đảo được 100%: tặng sticker và huy hiệu, mỗi thứ một lần. */
async function xetXongDao(db: Db, hocSinhId: string, daoId: string): Promise<boolean> {
  const bai = await db.select({ xem: tienDoBai.xemXongLuc, luyen: tienDoBai.luyenXongLuc }).from(baiHoc)
    .leftJoin(tienDoBai, and(eq(tienDoBai.baiHocId, baiHoc.id), eq(tienDoBai.hocSinhId, hocSinhId)))
    .where(and(eq(baiHoc.daoId, daoId), baiThay));
  const [td] = await db.select().from(tienDoDao).where(and(eq(tienDoDao.hocSinhId, hocSinhId), eq(tienDoDao.daoId, daoId)));
  if (!bai.length || !bai.every((b) => b.xem && b.luyen) || (td?.phanTramCaoNhat ?? 0) < 70) return false;
  const [d] = await db.select().from(dao).where(eq(dao.id, daoId));
  await db.insert(huyHieu).values({ hocSinhId, ma: `dao:${daoId}` }).onConflictDoNothing();
  const moi = await db.insert(sticker).values({ hocSinhId, nhanVat: d!.nhanVat }).onConflictDoNothing().returning();
  return moi.length > 0;
}

/** Ghi một mốc của bài; đủ cả hai mốc thì cộng sao (một lần duy nhất). */
async function ghiTienDoBai(db: Db, hocSinhId: string, b: { id: string; ten: string; daoId: string }, moc: "xemXongLuc" | "luyenXongLuc") {
  const luc = new Date();
  await db.insert(tienDoBai).values({ hocSinhId, baiHocId: b.id, [moc]: luc }).onConflictDoUpdate({
    target: [tienDoBai.hocSinhId, tienDoBai.baiHocId],
    set: { [moc]: sql`coalesce(${tienDoBai[moc]}, excluded.${sql.identifier(tienDoBai[moc].name)})` },
  });
  const [t] = await db.select().from(tienDoBai).where(and(eq(tienDoBai.hocSinhId, hocSinhId), eq(tienDoBai.baiHocId, b.id)));
  if (!t?.xemXongLuc || !t.luyenXongLuc) return { sao: 0, sticker: false };
  return {
    sao: await congSao(db, hocSinhId, `bai:${b.id}`, SAO.bai, `Hoàn thành bài “${b.ten}”`),
    sticker: await xetXongDao(db, hocSinhId, b.daoId),
  };
}

export async function xemXongBai(hs: HocSinh, baiId: string) {
  const { bai } = await canVaoBai(hs, baiId);
  const db = await layDb();
  return db.transaction((tx) => ghiTienDoBai(tx, hs.id, bai, "xemXongLuc"));
}

export async function tongSao(hocSinhId: string) {
  const db = await layDb();
  const [r] = await db.select({ t: sql<number>`coalesce(sum(${giaoDichSao.so}), 0)::int` }).from(giaoDichSao).where(eq(giaoDichSao.hocSinhId, hocSinhId));
  return r!.t;
}

async function vaoHopOnLai(db: Db, hocSinhId: string, cauIds: string[]) {
  const h = lichOn(null, false, new Date())!;
  for (const cauHoiId of new Set(cauIds)) {
    await db.insert(hopOnLai).select(
      db.select({
        hocSinhId: sql<string>`${hocSinhId}::uuid`.as("hoc_sinh_id"), cauHoiId: cauHoi.id,
        moc: sql<Moc>`${h.moc}::int`.as("moc"), denHan: sql<Date>`${h.denHan.toISOString()}::timestamptz`.as("den_han"),
      }).from(cauHoi).where(eq(cauHoi.id, cauHoiId)),
    ).onConflictDoUpdate({ target: [hopOnLai.hocSinhId, hopOnLai.cauHoiId], set: { moc: h.moc, denHan: h.denHan } });
  }
}

/* ---------- Lượt làm bài ---------- */
export async function batDau(hs: HocSinh, loai: "luyen-tap" | "test", noiId: string): Promise<string> {
  const db = await layDb();
  let daoId: string, baiHocId: string | null = null;
  if (loai === "luyen-tap") {
    const v = await canVaoBai(hs, noiId);
    [daoId, baiHocId] = [v.dao.id, v.bai.id];
  } else {
    const v = await trangDao(hs, noiId);
    if (!v.test.mo) throw new LoiHoc(403, "Bài test này chưa mở.");
    daoId = v.dao.id;
  }
  const noi = baiHocId ? eq(luotLam.baiHocId, baiHocId) : isNull(luotLam.baiHocId);
  // Còn bài đang làm dở trong ngày thì làm tiếp, không mất câu đã trả lời.
  const [do_] = await db.select({ id: luotLam.id }).from(luotLam).where(and(
    eq(luotLam.hocSinhId, hs.id), eq(luotLam.loai, loai), eq(luotLam.daoId, daoId), noi,
    isNull(luotLam.nopLuc), gt(luotLam.batDau, new Date(Date.now() - 24 * 3600 * 1000)),
  )).orderBy(desc(luotLam.batDau)).limit(1);
  if (do_) return do_.id;

  const cau = await db.select({ noiDung: cauHoi.noiDung }).from(cauHoi).where(and(
    eq(cauHoi.daoId, daoId), eq(cauHoi.mucDich, loai), baiHocId ? eq(cauHoi.baiHocId, baiHocId) : undefined, cauThay,
  ));
  if (!cau.length) throw new LoiHoc(404, "Bài này chưa có câu hỏi.");
  return db.transaction(async (tx) => {
    const [l] = await tx.insert(luotLam).values({ hocSinhId: hs.id, loai, daoId, baiHocId, tong: cau.length }).returning({ id: luotLam.id });
    await tx.insert(cauTraLoi).values(tron(cau).map((c, i) => ({
      luotLamId: l!.id, cauHoiId: c.noiDung.id, thuTu: i, banChup: chupCau(c.noiDung),
    })));
    return l!.id;
  });
}

async function layLuot(db: Db, hs: HocSinh, luotId: string, khoa = false) {
  if (!laUuid(luotId)) throw KHONG_THAY();
  const q = db.select().from(luotLam).where(and(eq(luotLam.id, luotId), eq(luotLam.hocSinhId, hs.id)));
  const [l] = khoa ? await q.for("update") : await q;
  if (!l) throw KHONG_THAY();
  return l;
}

export type LoiGiai = { dapAn: DapAn; giaiThich: string };
export type MucCau = { cau: CauCongKhai; traLoi: TraLoi | null; soLan: number; dung: boolean | null; xong: boolean; loiGiai?: LoiGiai; goiY?: string };
export type LuotChoEm = {
  id: string; loai: "luyen-tap" | "test"; daoId: string; level: number; baiHocId: string | null; ten: string; nhanVat: string;
  daNop: boolean; soDung: number | null; tong: number; thuong: { sao: number; sticker: boolean } | null; cau: MucCau[];
};

/** Dữ liệu một lượt làm cho học sinh. Đáp án chỉ có ở câu đã xong (luyện tập) hoặc bài đã nộp (test). */
export async function layLuotChoEm(hs: HocSinh, luotId: string): Promise<LuotChoEm> {
  const db = await layDb();
  const l = await layLuot(db, hs, luotId);
  const [d] = await db.select().from(dao).where(eq(dao.id, l.daoId));
  const [b] = l.baiHocId ? await db.select({ ten: baiHoc.ten }).from(baiHoc).where(eq(baiHoc.id, l.baiHocId)) : [];
  const ds = await db.select().from(cauTraLoi).where(eq(cauTraLoi.luotLamId, l.id)).orderBy(asc(cauTraLoi.thuTu));
  const daNop = l.nopLuc !== null;
  return {
    id: l.id, loai: l.loai, daoId: l.daoId, level: d!.level, baiHocId: l.baiHocId,
    ten: b?.ten ?? `Test đảo ${d!.ten}`, nhanVat: d!.nhanVat, daNop, soDung: l.soDung, tong: l.tong, thuong: l.thuong,
    cau: ds.map((c) => {
      const lo = l.loai === "test" ? daNop : c.xong;
      return {
        cau: congKhai(c.banChup), traLoi: c.traLoi, soLan: c.soLan, xong: c.xong,
        dung: lo || (l.loai === "luyen-tap" && c.soLan > 0) ? c.dung : null,
        ...(lo ? { loiGiai: { dapAn: c.banChup.dapAn, giaiThich: c.banChup.giaiThich } } : {}),
        ...(l.loai === "luyen-tap" && c.soLan === 1 && !c.xong ? { goiY: c.banChup.goiY } : {}),
      };
    }),
  };
}

export type PhanHoi =
  | { loai: "test"; daLuu: true }
  | { loai: "luyen-tap"; dung: boolean; xong: boolean; goiY?: string; loiGiai?: LoiGiai; hetBai: boolean; thuong: { sao: number; sticker: boolean } | null; soDung: number | null };

export async function traLoi(hs: HocSinh, luotId: string, thuTu: number, tl: TraLoi): Promise<PhanHoi> {
  const db = await layDb();
  return db.transaction(async (tx): Promise<PhanHoi> => {
    // Khóa lượt làm để hai yêu cầu gửi cùng lúc không tính trùng lần thử.
    const l = await layLuot(tx, hs, luotId, true);
    if (l.nopLuc) throw new LoiHoc(409, "Bài này đã nộp rồi.");
    const [c] = await tx.select().from(cauTraLoi).where(and(eq(cauTraLoi.luotLamId, l.id), eq(cauTraLoi.thuTu, thuTu)));
    if (!c) throw KHONG_THAY();
    if (!hopLe(c.banChup, tl)) throw new LoiHoc(400, "Câu trả lời chưa hợp lệ.");

    if (l.loai === "test") {
      await tx.update(cauTraLoi).set({ traLoi: tl, luc: new Date() }).where(eq(cauTraLoi.id, c.id));
      return { loai: "test", daLuu: true };
    }

    if (c.xong) throw new LoiHoc(409, "Câu này em làm xong rồi.");
    const dung = cham(c.banChup.dapAn, tl);
    const soLan = c.soLan + 1;
    const xong = dung || soLan >= 2;
    await tx.update(cauTraLoi).set({ traLoi: tl, cacLan: [...c.cacLan, tl], soLan, dung, xong, luc: new Date() }).where(eq(cauTraLoi.id, c.id));
    if (!dung) await vaoHopOnLai(tx, hs.id, [c.cauHoiId]);

    const tat = await tx.select({ dung: cauTraLoi.dung, xong: cauTraLoi.xong }).from(cauTraLoi).where(eq(cauTraLoi.luotLamId, l.id));
    const hetBai = tat.every((x) => x.xong);
    let thuong = null, soDung = null;
    if (hetBai) {
      const [b] = await tx.select().from(baiHoc).where(eq(baiHoc.id, l.baiHocId!));
      thuong = await ghiTienDoBai(tx, hs.id, b!, "luyenXongLuc");
      soDung = tat.filter((x) => x.dung).length;
      await tx.update(luotLam).set({ nopLuc: new Date(), soDung, thuong }).where(eq(luotLam.id, l.id));
    }
    return {
      loai: "luyen-tap", dung, xong, hetBai, thuong, soDung,
      ...(xong ? { loiGiai: { dapAn: c.banChup.dapAn, giaiThich: c.banChup.giaiThich } } : { goiY: c.banChup.goiY }),
    };
  });
}

export async function nopTest(hs: HocSinh, luotId: string): Promise<void> {
  const db = await layDb();
  await db.transaction(async (tx) => {
    const l = await layLuot(tx, hs, luotId, true);
    if (l.loai !== "test") throw KHONG_THAY();
    if (l.nopLuc) return; // Bấm nộp hai lần vẫn chỉ tính một.
    const ds = await tx.select().from(cauTraLoi).where(eq(cauTraLoi.luotLamId, l.id));
    const sai: string[] = [];
    for (const c of ds) {
      const dung = cham(c.banChup.dapAn, c.traLoi);
      if (!dung) sai.push(c.cauHoiId);
      await tx.update(cauTraLoi).set({ dung, xong: true, soLan: 1, cacLan: c.traLoi ? [c.traLoi] : [] }).where(eq(cauTraLoi.id, c.id));
    }
    const soDung = ds.length - sai.length;
    const dat = datTest(soDung, ds.length);
    // Làm tròn xuống khi chưa đạt để 69,6% không bị lưu thành 70%.
    const pt = dat ? phanTram(soDung, ds.length) : Math.floor((soDung / ds.length) * 100);
    await tx.insert(tienDoDao).values({ hocSinhId: hs.id, daoId: l.daoId, phanTramCaoNhat: pt }).onConflictDoUpdate({
      target: [tienDoDao.hocSinhId, tienDoDao.daoId],
      set: { phanTramCaoNhat: sql`greatest(${tienDoDao.phanTramCaoNhat}, ${pt})` },
    });
    let sao = 0;
    if (dat) sao += await congSao(tx, hs.id, `test:${l.daoId}`, SAO.testDat, "Đạt test cuối đảo");
    if (soDung === ds.length) sao += await congSao(tx, hs.id, `test100:${l.daoId}`, SAO.testTuyetDoi, "Đúng 100% test cuối đảo");
    const thuong = { sao, sticker: await xetXongDao(tx, hs.id, l.daoId) };
    await vaoHopOnLai(tx, hs.id, sai);
    await tx.update(luotLam).set({ nopLuc: new Date(), soDung, thuong }).where(eq(luotLam.id, l.id));
  });
}
