import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from "node:crypto";

const N = 2 ** 15;
const chay = (bi: string, muoi: Buffer, n: number) =>
  new Promise<Buffer>((ok, loi) =>
    scrypt(bi, muoi, 32, { N: n, r: 8, p: 1, maxmem: 128 * n * 8 * 2 }, (e, k) => (e ? loi(e) : ok(k))),
  );

export async function bam(biMat: string): Promise<string> {
  const muoi = randomBytes(16);
  return `scrypt$${N}$${muoi.toString("base64url")}$${(await chay(biMat, muoi, N)).toString("base64url")}`;
}

export async function khop(biMat: string, hash: string): Promise<boolean> {
  const [loai, n, muoi, khoa] = hash.split("$");
  if (loai !== "scrypt" || !n || !muoi || !khoa) return false;
  const dung = Buffer.from(khoa, "base64url");
  const thu = await chay(biMat, Buffer.from(muoi, "base64url"), Number(n));
  return dung.length === thu.length && timingSafeEqual(dung, thu);
}

export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
export const maNgauNhien = () => randomBytes(32).toString("base64url");

/** Bỏ các ký tự dễ nhầm (0/O, 1/I/L). */
const CHU = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const taoChuoi = (dai: number) => Array.from({ length: dai }, () => CHU[randomInt(CHU.length)]).join("");

export function taoPin(): string {
  for (;;) {
    const p = String(randomInt(10000)).padStart(4, "0");
    const deu = new Set(p).size === 1;
    if (!deu && !"01234567890".includes(p) && !"09876543210".includes(p)) return p;
  }
}
