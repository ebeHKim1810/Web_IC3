import { existsSync } from "node:fs";
import { dongDb } from "../src/server/db";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

/** Chạy một lệnh, in lỗi gọn gàng và luôn đóng database. */
export async function chay(viec: () => Promise<void>) {
  try {
    await viec();
  } catch (e) {
    console.error(`\n✖ ${e instanceof Error ? e.message : String(e)}\n`);
    process.exitCode = 1;
  } finally {
    await dongDb();
  }
}

export function canBien(ten: string): string {
  const v = process.env[ten];
  if (!v) throw new Error(`Thiếu ${ten} trong file .env.local (xem .env.example).`);
  return v;
}
