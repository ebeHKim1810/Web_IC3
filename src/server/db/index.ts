import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;
const THU_MUC_MIGRATION = path.join(process.cwd(), "drizzle");

/** PGlite chỉ cho một tiến trình mở thư mục dữ liệu; mở hai lần cùng lúc sẽ làm hỏng dữ liệu. */
function khoaThuMuc(thuMuc: string) {
  const file = `${thuMuc}.lock`;
  const giuKhoa = () => {
    try {
      return Number(readFileSync(file, "utf8"));
    } catch {
      return 0;
    }
  };
  const conSong = (pid: number) => {
    if (!pid || pid === process.pid) return false;
    try {
      process.kill(pid, 0);
      return true;
    } catch (e) {
      return (e as NodeJS.ErrnoException).code === "EPERM";
    }
  };
  for (let lan = 0; ; lan++) {
    try {
      writeFileSync(file, String(process.pid), { flag: "wx" });
      break;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "EEXIST" || lan > 2) throw e;
      const pid = giuKhoa();
      if (conSong(pid)) {
        throw new Error(
          `Database cục bộ đang được chương trình khác dùng (mã tiến trình ${pid}). ` +
            "Hãy tắt web đang chạy (bấm Ctrl+C ở cửa sổ đó) rồi chạy lại lệnh này.",
        );
      }
      rmSync(file, { force: true });
    }
  }
  process.once("exit", () => {
    if (giuKhoa() === process.pid) rmSync(file, { force: true });
  });
}

async function moDb(): Promise<{ db: Db; dong: () => Promise<void> }> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { default: postgres } = await import("postgres");
    const { drizzle } = await import("drizzle-orm/postgres-js");
    // prepare: false để dùng được với cổng pooler của Neon.
    const kh = postgres(url, { prepare: false, max: 5 });
    return { db: drizzle(kh, { schema }), dong: () => kh.end() };
  }
  if (process.env.VERCEL) throw new Error("Thiếu DATABASE_URL trên môi trường production.");

  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const noi = process.env.PGLITE_DIR || path.join(process.cwd(), "data", "pglite");
  if (!noi.startsWith("memory://")) {
    mkdirSync(path.dirname(noi), { recursive: true });
    khoaThuMuc(noi);
  }
  const kh = new PGlite(noi);
  const db = drizzle(kh, { schema });
  await migrate(db, { migrationsFolder: THU_MUC_MIGRATION });
  return { db, dong: () => kh.close() };
}

// Giữ trên globalThis để tải lại mã khi dev không mở database lần hai.
const g = globalThis as typeof globalThis & { __db?: ReturnType<typeof moDb> };

export async function layDb(): Promise<Db> {
  g.__db ??= moDb().catch((e) => {
    g.__db = undefined;
    throw e;
  });
  return (await g.__db).db;
}

export async function dongDb() {
  const d = await g.__db;
  g.__db = undefined;
  await d?.dong();
}
