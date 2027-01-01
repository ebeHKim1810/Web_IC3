/** Các luật của trang web, viết thành hàm thuần để dễ kiểm thử. */

export const DIEM_DAT_TEST = 70;
export const SAO = { bai: 10, testDat: 20, testTuyetDoi: 10 } as const;

export const phanTram = (dung: number, tong: number) => (tong > 0 ? Math.round((dung / tong) * 100) : 0);

/** Xét đạt trên tỉ lệ thật, không dùng số đã làm tròn (69,6% chưa phải 70%). */
export const datTest = (dung: number, tong: number) => tong > 0 && dung * 100 >= tong * DIEM_DAT_TEST;

/* ---- Thi thử ---- */
export const THI_THU_MAC_DINH = {
  1: { soCau: 31, phut: 50, diemDat: 700 },
  2: { soCau: 36, phut: 50, diemDat: 700 },
  3: { soCau: 42, phut: 50, diemDat: 700 },
} as const;

/** Điểm ước lượng trên thang 1000, không phải cách chấm chính thức. */
export const diemThiThu = (dung: number, tong: number) => (tong > 0 ? Math.round((dung / tong) * 1000) : 0);

/** Giờ kết thúc do server giữ; không có giờ kết thúc nghĩa là không giới hạn. */
export const daHetGio = (hetGio: Date | null, bayGio: Date) => hetGio !== null && bayGio.getTime() >= hetGio.getTime();

/* ---- Mở khóa đảo ---- */
export type TrangThaiDao = "sap-co" | "tat" | "khoa" | "mo";

/**
 * Mở lần lượt: đạt đảo trước thì mở đảo sau. Đảo chưa có nội dung đã duyệt hoặc bị tắt
 * được bỏ qua, để không chặn các đảo phía sau.
 */
export function xetMoKhoa(
  dao: { id: string; coNoiDung: boolean; dat: boolean }[],
  lop: { khoaTuanTu: boolean; daoTat: string[] },
): { dao: Record<string, TrangThaiDao>; thiThu: boolean } {
  const kq: Record<string, TrangThaiDao> = {};
  let duong = true;
  for (const d of dao) {
    if (lop.daoTat.includes(d.id)) kq[d.id] = "tat";
    else if (!d.coNoiDung) kq[d.id] = "sap-co";
    else {
      kq[d.id] = duong || !lop.khoaTuanTu ? "mo" : "khoa";
      if (!d.dat) duong = false;
    }
  }
  const du7 = dao.length === 7 && dao.every((d) => d.coNoiDung);
  return { dao: kq, thiThu: du7 && (!lop.khoaTuanTu || dao.every((d) => d.dat)) };
}

/* ---- Ôn lại 1–3–7 ngày ---- */
export type Moc = 1 | 3 | 7;
const NGAY = 24 * 60 * 60 * 1000;

/** Trả về mốc kế tiếp, hoặc null khi đã nhớ bài (đúng ở mốc 7 ngày). */
export function lichOn(moc: Moc | null, dung: boolean, bayGio: Date): { moc: Moc; denHan: Date } | null {
  const ke: Moc | null = !dung || moc === null ? 1 : moc === 1 ? 3 : moc === 3 ? 7 : null;
  return ke && { moc: ke, denHan: new Date(bayGio.getTime() + ke * NGAY) };
}

/* ---- Tiến độ đảo ---- */
/** Mỗi bài học là một phần, test cuối đảo là một phần. */
export const tienDoDao = (baiXong: number, tongBai: number, testDat: boolean) =>
  tongBai === 0 ? 0 : Math.floor(((baiXong + (testDat ? 1 : 0)) / (tongBai + 1)) * 100);
