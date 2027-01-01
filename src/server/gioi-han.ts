import { eq, sql } from "drizzle-orm";
import { layDb } from "./db";
import { nhapSai } from "./db/schema";

const PHUT = 15;

/**
 * Tăng bộ đếm TRƯỚC khi kiểm tra mật khẩu, trong một câu lệnh duy nhất, để nhiều yêu cầu
 * gửi cùng lúc cũng không vượt được giới hạn. Trả về false nếu đã quá số lần.
 */
export async function demLan(khoa: string, toiDa: number): Promise<boolean> {
  const db = await layDb();
  const cu = sql`${nhapSai.batDau} < now() - make_interval(mins => ${PHUT})`;
  const [d] = await db.insert(nhapSai).values({ khoa, soLan: 1, batDau: new Date() })
    .onConflictDoUpdate({
      target: nhapSai.khoa,
      set: {
        soLan: sql`case when ${cu} then 1 else ${nhapSai.soLan} + 1 end`,
        batDau: sql`case when ${cu} then now() else ${nhapSai.batDau} end`,
      },
    })
    .returning({ soLan: nhapSai.soLan });
  return d!.soLan <= toiDa;
}

/** Nhập đúng thì trả lại lượt: cả lớp dùng chung một IP vẫn đăng nhập được. */
export async function traLuot(khoa: string) {
  const db = await layDb();
  await db.update(nhapSai).set({ soLan: sql`greatest(${nhapSai.soLan} - 1, 0)` }).where(eq(nhapSai.khoa, khoa));
}

export async function xoaDem(khoa: string) {
  const db = await layDb();
  await db.delete(nhapSai).where(eq(nhapSai.khoa, khoa));
}

export const LOI_QUA_NHIEU = "Nhập sai nhiều lần quá. Em nghỉ 15 phút rồi thử lại, hoặc nhờ thầy cô nhé!";
