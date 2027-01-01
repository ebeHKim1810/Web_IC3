import { readFileSync } from "node:fs";
import path from "node:path";
import { tron } from "@/lib/cham";
import type { NoiDungPhieu } from "@/lib/noi-dung/schema";
import type { nguonPdf } from "./noi-dung";

type Nguon = NonNullable<Awaited<ReturnType<typeof nguonPdf>>>;

const e = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const goc = (...p: string[]) => path.join(/*turbopackIgnore: true*/ process.cwd(), ...p);
const b64 = (f: string) => readFileSync(f).toString("base64");
const hinh = (loai: "hinh" | "nhan-vat", ma: string) => `data:image/svg+xml;base64,${b64(goc("public", loai, `${ma}.svg`))}`;
const CHU_CAI = "ABCDEFGH";

/** Nhúng thẳng font vào trang để máy nào in cũng đúng dấu tiếng Việt. */
const font = () => (["vietnamese", "latin-ext", "latin"] as const).map((b, i) => `@font-face{font-family:Nunito;font-weight:200 1000;src:url(data:font/woff2;base64,${b64(goc("node_modules", "@fontsource-variable", "nunito", "files", `nunito-${b}-wght-normal.woff2`))}) format("woff2");unicode-range:${[
  "U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB",
  "U+0100-0101,U+0104-010F,U+0112-0127,U+012A-0167,U+016A-019F,U+1E00-1E9F",
  "U+0000-00FF,U+2000-206F,U+2190-2193,U+2212,U+2215",
][i]}}`).join("");

const CSS = `
@page{size:A4 portrait;margin:15mm}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Nunito,Arial,sans-serif;font-size:12.5pt;line-height:1.42;color:#1d1626;font-weight:500;-webkit-print-color-adjust:exact;print-color-adjust:exact}
@media screen{body{max-width:180mm;margin:10mm auto}}
b,h1,h2,h3{font-weight:850}
header{display:flex;align-items:center;gap:5mm;border-bottom:.8mm solid #1d1626;padding-bottom:3mm;margin-bottom:4mm}
header img{width:19mm}header h1{font-size:19pt;line-height:1.15}header .loai{font-size:12.5pt;font-weight:800}
.ten{display:flex;gap:6mm;margin-bottom:4mm;font-weight:800}.ten span{flex:1;display:flex;gap:2mm;align-items:flex-end}.ten span:last-child{flex:.45}.ten i{flex:1;border-bottom:.35mm dotted #1d1626;height:7mm}
.khoi{break-inside:avoid;border:.5mm solid #1d1626;border-radius:4mm;padding:3.2mm 4mm;margin-bottom:3.8mm}
h2{font-size:14pt;line-height:1.25;margin-bottom:1.5mm;break-after:avoid}
.bai{display:grid;grid-template-columns:41mm 1fr;gap:4mm}.bai img{width:41mm;border-radius:3mm;border:.3mm solid #1d1626}
.tk{margin-bottom:2mm}.nho{border:.5mm dashed #1d1626;border-radius:3mm;padding:1.6mm 3mm;background:#f4f1f8}.nho ul{padding-left:5mm}
.noi{display:grid;grid-template-columns:55mm 1fr 92mm;row-gap:2mm;align-items:center}.noi div{border:.35mm solid #1d1626;border-radius:2mm;padding:1.3mm 3mm}.noi s{text-decoration:none;display:flex;justify-content:space-between;padding:0 2mm}.noi s::before,.noi s::after{content:"";width:2mm;height:2mm;border-radius:50%;background:#1d1626}
.tu{display:flex;flex-wrap:wrap;gap:2mm 4mm;justify-content:center;border:.35mm solid #1d1626;border-radius:3mm;padding:1.5mm;margin:1mm 0 2.5mm;font-weight:800}
ol.cau{padding-left:6mm}ol.cau li{margin-bottom:1.9mm;break-inside:avoid}ol.cau li::marker{font-weight:850}
.cho{display:inline-block;min-width:34mm;border-bottom:.35mm solid #1d1626;text-align:center;font-weight:850;line-height:1.1}
.lc{display:flex;flex-wrap:wrap;gap:0 9mm}.dung{border:.6mm solid #1d1626;border-radius:3mm;padding:0 2mm;font-weight:850}
.dong{border-bottom:.3mm dotted #1d1626;height:8.6mm}.th{background:#f4f1f8;border-radius:3mm;padding:2mm 3mm;border:.3mm solid #1d1626}
.loi{margin-top:2mm;border-left:1.4mm solid #1d1626;padding-left:3mm}.da{padding-left:5mm}
.cam{border:.6mm solid #1d1626;border-radius:3mm;padding:1.5mm 3mm;text-align:center;font-weight:850;margin-bottom:4mm}`;

/** Trộn cố định theo nội dung: phiếu và đáp án luôn khớp nhau. */
function tronCoDinh(ds: string[]) {
  let h = [...ds.join("|")].reduce((a, c) => (Math.imul(a, 31) + c.codePointAt(0)!) >>> 0, 7);
  const nn = () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0), h / 2 ** 32);
  let kq = tron(ds, nn);
  while (kq.some((x, i) => x === ds[i]) && ds.length > 2) kq = tron(ds, nn);
  return kq;
}

function baiTap(b: NoiDungPhieu["baiTap"][number], so: number, loiGiai: boolean) {
  const dau = `<h2>Bài ${so}. ${e(b.de)}</h2>`;
  let than = "";
  if (b.kieu === "noi") {
    const phai = tronCoDinh(b.cap.map((c) => c.phai));
    than = loiGiai
      ? `<ol class="cau">${b.cap.map((c) => `<li>${e(c.trai)} → <b>${CHU_CAI[phai.indexOf(c.phai)]}. ${e(c.phai)}</b></li>`).join("")}</ol>`
      : `<div class="noi">${b.cap.map((c, i) => `<div><b>${i + 1}.</b> ${e(c.trai)}</div><s></s><div><b>${CHU_CAI[i]}.</b> ${e(phai[i]!)}</div>`).join("")}</div>`;
  } else if (b.kieu === "dien") {
    than = `${loiGiai ? "" : `<div class="tu">${tronCoDinh(b.tuChoSan).map((t) => `<span>${e(t)}</span>`).join("<span>•</span>")}</div>`}<ol class="cau">${b.cau.map((c) => `<li>${e(c.chu).replace("___", `<span class="cho">${loiGiai ? e(c.dapAn) : "&nbsp;"}</span>`)}</li>`).join("")}</ol>`;
  } else if (b.kieu === "khoanh") {
    than = `<ol class="cau">${b.cau.map((c) => `<li><b>${e(c.chu)}</b><div class="lc">${c.luaChon.map((l, i) => `<span class="${loiGiai && i === c.dapAn ? "dung" : ""}">${CHU_CAI[i]}. ${e(l)}${loiGiai && i === c.dapAn ? " ✓" : ""}</span>`).join("")}</div></li>`).join("")}</ol>`;
  } else {
    than = `<p class="th">${e(b.tinhHuong)}</p>${loiGiai ? `<p style="margin-top:2mm"><b>Gợi ý trả lời:</b></p><ul class="da">${b.goiYTraLoi.map((g) => `<li>${e(g)}</li>`).join("")}</ul>` : '<div class="dong"></div>'.repeat(b.soDong)}`;
  }
  return `<section class="khoi">${dau}${than}${loiGiai ? `<p class="loi"><b>Lỗi hay gặp:</b> ${e(b.loiHayGap)}</p>` : ""}</section>`;
}

/** Trang HTML in hoàn chỉnh, tự chứa font và hình. */
export function taoHtmlIn(n: Nguon): string {
  const ten = { "ly-thuyet": "Lý thuyết", phieu: "Phiếu bài tập", "dap-an": "Đáp án" }[n.loai];
  const dau = `<header><img src="${hinh("nhan-vat", `${n.dao.nhanVat}-tinh`)}" alt=""><div><p class="loai">${ten} • Level ${n.dao.level} • Đảo ${n.dao.so}</p><h1>${e(n.dao.ten)}</h1></div></header>`;
  const than = n.loai === "ly-thuyet"
    ? n.bai!.map((b, i) => `<section class="khoi bai"><img src="${hinh("hinh", b.hinh)}" alt=""><div><h2>${i + 1}. ${e(b.ten)}</h2><div class="tk">${b.tuKhoa.map((t) => `<p><b>${e(t.tu)}:</b> ${e(t.nghia)}</p>`).join("")}</div><div class="nho"><b>Ghi nhớ</b><ul>${b.ghiNho.map((g) => `<li>${e(g)}</li>`).join("")}</ul></div></div></section>`).join("")
    : `${n.loai === "phieu" ? '<div class="ten"><span>Họ và tên: <i></i></span><span>Lớp: <i></i></span></div>' : '<p class="cam">Dành cho thầy cô – không phát cho học sinh</p>'}${n.phieu!.baiTap.map((b, i) => baiTap(b, i + 1, n.loai === "dap-an")).join("")}`;
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>${ten} – ${e(n.dao.ten)}</title><style>${font()}${CSS}</style></head><body>${dau}${than}</body></html>`;
}
