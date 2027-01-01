import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

/** Lớp lưu file chung. Cục bộ dùng thư mục storage/; Cloudflare R2 được thêm ở giai đoạn 6. */
export interface Storage {
  ghi(khoa: string, du: Uint8Array): Promise<void>;
  doc(khoa: string): Promise<Buffer | null>;
}

const KHOA_HOP_LE = /^[a-z0-9-]+(\/[a-z0-9-]+)*\.[a-z0-9]+$/;

class LuuCucBo implements Storage {
  constructor(private goc: string) {}
  private duong(khoa: string) {
    if (!KHOA_HOP_LE.test(khoa)) throw new Error(`Tên file không hợp lệ: ${khoa}`);
    return path.join(/*turbopackIgnore: true*/ this.goc, khoa);
  }
  async ghi(khoa: string, du: Uint8Array) {
    const d = this.duong(khoa);
    await mkdir(path.dirname(d), { recursive: true });
    await writeFile(`${d}.tam`, du);
    await rename(`${d}.tam`, d);
  }
  async doc(khoa: string) {
    try {
      return await readFile(this.duong(khoa));
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw e;
    }
  }
}

export function layStorage(): Storage {
  if (process.env.VERCEL) throw new Error("Production chưa cấu hình R2 (giai đoạn 6).");
  return new LuuCucBo(process.env.STORAGE_DIR || path.join(process.cwd(), "storage"));
}
