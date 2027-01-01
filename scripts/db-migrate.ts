import { chay } from "./chung";
import { layDb } from "../src/server/db";

void chay(async () => {
  if (!process.env.DATABASE_URL) {
    await layDb(); // PGlite tự cập nhật cấu trúc khi mở.
  } else {
    const { default: postgres } = await import("postgres");
    const { drizzle } = await import("drizzle-orm/postgres-js");
    const { migrate } = await import("drizzle-orm/postgres-js/migrator");
    const kh = postgres(process.env.DATABASE_URL, { max: 1 });
    await migrate(drizzle(kh), { migrationsFolder: "drizzle" });
    await kh.end();
  }
  console.log("✔ Database đã ở cấu trúc mới nhất");
});
