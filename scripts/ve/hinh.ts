/** Hình minh họa bài học, khung 480×300, cùng phong cách nét mềm – màu pastel. */
import { tim } from "./nhan-vat";

const NET = "#5a4668";
const C = { hong: "#f9a8c4", hongN: "#ffe6ee", vang: "#ffdf7e", kem: "#fff6dc", mint: "#a9e5cb", mintN: "#e4f8ef", tim: "#cdb8ee", timN: "#f0eafd", xanh: "#a9d6f7", xanhN: "#e6f4ff", nau: "#dcb590", do: "#f0718f" };
const S = `stroke="${NET}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const FONT = `font-family="Nunito,'Segoe UI',Arial,sans-serif" fill="${NET}"`;

const khung = (nen: string, ...p: string[]) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300"><rect width="480" height="300" rx="28" fill="${nen}"/>${p.join("")}</svg>\n`;
const nhom = (x: number, y: number, k: number, ...p: string[]) => `<g transform="translate(${x} ${y}) scale(${k})">${p.join("")}</g>`;
const o = (x: number, y: number, w: number, h: number, r: number, mau: string, net = true) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${mau}" ${net ? S : ""}/>`;
const tron = (x: number, y: number, r: number, mau: string, net = true) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${mau}" ${net ? S : ""}/>`;
const duong = (d: string, mau = "none", them = "") => `<path d="${d}" fill="${mau}" ${S} ${them}/>`;
const chu = (x: number, y: number, t: string, co = 20, them = `text-anchor="middle"`) => `<text x="${x}" y="${y}" font-size="${co}" font-weight="800" ${FONT} ${them}>${t}</text>`;
const trai = `text-anchor="start"`;
const vach = (x: number, y: number, w: number, mau = "#d9cfe4") => `<path d="M${x} ${y}h${w}" stroke="${mau}" stroke-width="8" stroke-linecap="round"/>`;
const may = (x: number, y: number, k = 1) => nhom(x, y, k, `<path d="M-40 14a16 16 0 0 1 4-31a24 24 0 0 1 45-6a19 19 0 0 1 27 37z" fill="#fff" opacity=".8"/>`);

/* ---- Đồ vật (gốc tọa độ ở tâm) ---- */
const manHinh = (x: number, y: number, w: number, h: number, trong = "", nen = "#fff") =>
  `${duong(`M${x - 22} ${y + h / 2 + 30}l6-28h32l6 28z`, "#d9cfe4")}${duong(`M${x - 46} ${y + h / 2 + 31}h92`)}${o(x - w / 2, y - h / 2, w, h, 16, C.tim)}${o(x - w / 2 + 11, y - h / 2 + 11, w - 22, h - 22, 8, nen)}${trong}`;
const dienThoai = (x: number, y: number, w: number, h: number, trong = "", nen = "#fff") =>
  `${o(x - w / 2, y - h / 2, w, h, 20, C.tim)}${o(x - w / 2 + 9, y - h / 2 + 18, w - 18, h - 36, 8, nen)}<path d="M${x - 11} ${y - h / 2 + 9}h22" stroke="${NET}" stroke-width="4" stroke-linecap="round"/>${trong}`;
const oKhoa = (x: number, y: number, k = 1, mau = C.vang) =>
  nhom(x, y, k, duong("M-15 -4v-13a15 15 0 0 1 30 0v13"), o(-25, -6, 50, 38, 11, mau), tron(0, 9, 4.5, NET, false), `<path d="M0 10v9" stroke="${NET}" stroke-width="5" stroke-linecap="round"/>`);
const phongBi = (x: number, y: number, k = 1, mau = "#fff") => nhom(x, y, k, o(-38, -26, 76, 52, 8, mau), duong("M-36 -22L0 8L36 -22"));
const virus = (x: number, y: number, k = 1, mau = "#9ad67e") => {
  const gai = Array.from({ length: 8 }, (_, i) => {
    const a = (Math.PI / 4) * i;
    return `<path d="M${(30 * Math.cos(a)).toFixed(1)} ${(30 * Math.sin(a)).toFixed(1)}L${(44 * Math.cos(a)).toFixed(1)} ${(44 * Math.sin(a)).toFixed(1)}" ${S}/><circle cx="${(47 * Math.cos(a)).toFixed(1)}" cy="${(47 * Math.sin(a)).toFixed(1)}" r="6" fill="${mau}" ${S}/>`;
  }).join("");
  return nhom(x, y, k, gai, tron(0, 0, 32, mau), `<path d="M-19 -12l11 5M19 -12l-11 5" ${S}/><circle cx="-10" cy="0" r="4.5" fill="${NET}"/><circle cx="10" cy="0" r="4.5" fill="${NET}"/><path d="M-10 14q5-7 10 0q5-7 10 0" fill="none" ${S}/>`);
};
const usb = (x: number, y: number, k = 1) => nhom(x, y, k, o(-44, -17, 58, 34, 9, C.hong), o(14, -12, 26, 24, 4, "#e9e4f0"), `<path d="M22 -4h8M22 4h8" ${S}/>`, chu(-15, 8, "?", 24));
const ghim = (x: number, y: number, k = 1, mau = C.do) => nhom(x, y, k, duong("M0 34C-30 2 -26 -32 0 -32S30 2 0 34Z", mau), tron(0, -7, 10, "#fff"));
const mayAnh = (x: number, y: number, k = 1) => nhom(x, y, k, duong("M-14 -20l6-12h16l6 12z", C.tim), o(-38, -21, 76, 50, 12, C.tim), tron(0, 4, 17, "#fff"), tron(0, 4, 8, NET, false), tron(26, -10, 3.5, C.vang, false));
const micro = (x: number, y: number, k = 1) => nhom(x, y, k, o(-13, -36, 26, 44, 13, C.mint), duong("M-24 -6a24 24 0 0 0 48 0M0 18v14M-14 33h28"), `<path d="M-5 -22h10M-5 -12h10" stroke="${NET}" stroke-width="3" stroke-linecap="round"/>`);
const danhBa = (x: number, y: number, k = 1) => nhom(x, y, k, o(-26, -33, 54, 66, 9, C.vang), tron(2, -9, 9, "#fff"), duong("M-14 17q16-22 32 0z", "#fff"), `<path d="M-32 -18h10M-32 0h10M-32 18h10" ${S}/>`);
const anhChup = (x: number, y: number, k = 1) => nhom(x, y, k, o(-36, -28, 72, 56, 9, "#fff"), tron(-15, -11, 7, C.vang), duong("M-34 22L-10 -2L6 14L16 4L34 22Z", C.mint));
const qua = (x: number, y: number, k = 1) => nhom(x, y, k, o(-34, -10, 68, 48, 7, C.hong), o(-40, -24, 80, 18, 6, C.do), `<path d="M0 -24v62" stroke="${C.vang}" stroke-width="11"/>`, duong("M0 -25C-12 -50 -36 -42 -25 -27ZM0 -25C12 -50 36 -42 25 -27Z", C.vang));
const mat_ = (x: number, y: number, k = 1, dong = false) => nhom(x, y, k, dong ? duong("M-30 0q30 26 60 0M-20 12l-6 9M0 16v11M20 12l6 9") : duong("M-34 0Q0 -34 34 0Q0 34 -34 0Z", "#fff") + tron(0, 0, 13, C.xanh) + tron(0, 0, 6, NET, false));
const congTac = (x: number, y: number, bat: boolean) => `${o(x - 25, y - 14, 50, 28, 14, bat ? C.mint : "#e3dcea")}${tron(x + (bat ? 11 : -11), y, 10, "#fff")}`;
const hoiCham = (x: number, y: number, co = 46) => `<text x="${x}" y="${y}" font-size="${co}" font-weight="900" text-anchor="middle" font-family="Nunito,'Segoe UI',Arial" fill="${C.do}" stroke="#fff" stroke-width="5" paint-order="stroke">?</text>`;
const saoNho = (x: number, y: number, k = 1, mau = C.vang) => nhom(x, y, k, `<path d="M0 -14Q3 -3 14 0Q3 3 0 14Q-3 3 -14 0Q-3 -3 0 -14Z" fill="${mau}" stroke="${NET}" stroke-width="3" stroke-linejoin="round"/>`);
const vanTay = (x: number, y: number, k = 1) => nhom(x, y, k, tron(0, 0, 44, C.hongN), `<g fill="none" stroke="${C.do}" stroke-width="5" stroke-linecap="round"><path d="M-25 14v-14a25 25 0 0 1 50 0v10"/><path d="M-14 24v-24a14 14 0 0 1 28 0v20"/><path d="M0 0v28"/><path d="M25 22v2"/></g>`);

/* ---- Người ---- */
type Toc = "ngan" | "dai";
const dauNguoi = (x: number, y: number, r: number, toc: Toc, mat: "cuoi" | "moi" | "ngu" = "cuoi", nghieng = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${nghieng}) scale(${r / 34})">${toc === "dai" ? duong("M-36 0Q-44 40 -28 44L28 44Q44 40 36 0Z", "#8a5f4d") : ""}${tron(0, 0, 34, "#ffe0c7")}${duong("M-34 2Q-38 -38 0 -38T34 2Q22 -6 16 -18Q-8 -2 -34 2Z", "#8a5f4d")}${mat === "ngu" ? `<path d="M-16 7q5 5 10 0M6 7q5 5 10 0M-5 17q6 6 12 0" fill="none" ${S}/>` : mat === "moi" ? `<path d="M-16 7q5 5 10 0M6 7q5 5 10 0M-6 21q6-5 12 0" fill="none" ${S}/>` : `<circle cx="-10" cy="7" r="4" fill="${NET}"/><circle cx="12" cy="7" r="4" fill="${NET}"/><path d="M-5 16q6 7 12 0" fill="none" ${S}/>`}<ellipse cx="-20" cy="15" rx="6" ry="4" fill="#ff9db8"/><ellipse cx="21" cy="15" rx="6" ry="4" fill="#ff9db8"/></g>`;
const banTren = (x: number, y: number, k: number, ao: string, toc: Toc, mat: "cuoi" | "moi" = "cuoi") =>
  nhom(x, y, k, duong("M-44 76Q-44 30 0 30T44 76Z", ao), dauNguoi(0, 0, 38, toc, mat));
const chiThe = (d: string, mau: string, day: number) =>
  `<path d="${d}" fill="none" stroke="${NET}" stroke-width="${day + 8}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${mau}" stroke-width="${day}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** Người ngồi máy tính nhìn ngang, vẽ theo hệ tọa độ 480×300. */
function ngoi(kieu: "dung" | "gu" | "nga", ao: string, toc: Toc) {
  const T = {
    dung: { dau: [190, 72, 0], lung: "M166 198Q162 150 184 122", chan: "M166 206L234 208L234 264", giay: [242, 270], tay: "M184 134L196 172L262 164", man: 372, ghe: 138 },
    gu: { dau: [262, 104, 18], lung: "M160 200Q138 128 226 136", chan: "M162 206L226 208L204 262", giay: [212, 270], tay: "M218 148L230 184L270 168", man: 318, ghe: 126 },
    nga: { dau: [112, 96, -22], lung: "M192 206Q150 190 132 136", chan: "M192 208L262 196L330 166", giay: [338, 158], tay: "M140 150L176 176L214 164", man: 396, ghe: 120 },
  }[kieu];
  const [dx, dy, g] = T.dau as [number, number, number];
  const ghe = kieu === "nga" ? "M104 130L146 222" : `M${T.ghe} 128V220`;
  return `${chiThe(ghe, C.nau, 9)}${chiThe(`M${kieu === "nga" ? 146 : T.ghe} 224H206`, C.nau, 10)}${duong("M170 230v44M146 276h50")}
    ${o(T.man, 78, 18, 84, 7, C.tim)}${duong(`M${T.man + 9} 162v14M${T.man - 10} 177h40`)}
    ${o(252, 178, 190, 13, 6, "#f2d3a8")}${duong("M424 192v82M276 192v82")}${kieu === "nga" ? "" : o(256, 169, 48, 9, 4, "#fff")}
    ${chiThe(T.chan, "#8fb3e6", 22)}<ellipse cx="${T.giay[0]}" cy="${T.giay[1]}" rx="20" ry="10" fill="${C.do}" ${S}/>
    ${chiThe(T.lung, ao, 40)}${dauNguoi(dx, dy, 36, toc, kieu === "dung" ? "cuoi" : "moi", g)}${chiThe(T.tay, "#ffe0c7", 11)}`;
}

/* ---- Màn hình giao diện cho câu bấm vùng: tọa độ khớp với % trong content ---- */
const dongCaiDat = (y: number, h: number, icon: string, ten: string, phai: string) =>
  `${o(38.4, y, 403.2, h, 12, "#fff")}${icon}${chu(98, y + h / 2 + 7, ten, 20, trai)}${phai}`;
const muiTen = (y: number) => duong(`M412 ${y - 7}l8 7l-8 7`);

/* ---- Đảo ---- */
const dao = (mau: string, dam: string, ...do_: string[]) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 220"><ellipse cx="150" cy="172" rx="140" ry="40" fill="#fff" opacity=".65"/><path d="M26 152Q36 196 150 200T274 152Z" fill="#e9cfa0" ${S}/><path d="M22 148Q30 108 88 110Q104 84 150 84T214 108Q270 108 278 148Q270 172 150 172T22 148Z" fill="${mau}" ${S}/><path d="M48 142q30-16 56-8M196 130q30-4 48 12" stroke="${dam}" stroke-width="7" stroke-linecap="round" fill="none"/>${do_.join("")}</svg>\n`;
const cay = (x: number, y: number, k = 1, mau = "#8fd3a6") => nhom(x, y, k, duong("M0 0v-24"), tron(0, -40, 21, mau), tron(-7, -46, 3, "#fff", false));
const co = (x: number, y: number) => duong(`M${x} ${y}v-42`) + duong(`M${x} ${y - 42}l28 10l-28 10z`, C.do);

const chiecMatNa = nhom(240, 128, 1,
  duong("M-40 6L-52 -46Q-30 -44 -18 -30ZM40 6L52 -46Q30 -44 18 -30Z", "#a9a3b8"), tron(0, 4, 46, "#a9a3b8"),
  duong("M-16 38Q0 58 16 38Z", "#c8c3d4"),
  `<path d="M-44 -6a14 14 0 0 1 6-24a16 16 0 0 1 26-12a16 16 0 0 1 25 0a16 16 0 0 1 26 12a14 14 0 0 1 6 24q-4 34-45 36t-44-36z" fill="#fff" ${S}/>`,
  `<circle cx="-15" cy="-2" r="5" fill="${NET}"/><circle cx="15" cy="-2" r="5" fill="${NET}"/><path d="M-9 13q9 8 18 0" fill="none" ${S}/><ellipse cx="-26" cy="9" rx="6" ry="4" fill="#ff9db8"/><ellipse cx="26" cy="9" rx="6" ry="4" fill="#ff9db8"/>`);

export const HINH: Record<string, string> = {
  /* Bài 1 */
  "virus-may-tinh": khung(C.mintN, may(70, 60), may(420, 70, 0.8), manHinh(240, 130, 250, 168, `${vach(146, 86, 70)}${vach(146, 108, 46)}${vach(146, 130, 58)}`), virus(284, 130, 1.25), virus(112, 218, 0.6, C.hong), virus(390, 210, 0.7, C.vang)),
  "duong-virus": khung(C.timN, `<path d="M112 92Q150 130 176 124M368 92Q330 130 304 124M240 214V196" fill="none" stroke="${C.do}" stroke-width="6" stroke-dasharray="2 13" stroke-linecap="round"/>`, manHinh(240, 108, 126, 92, hoiCham(240, 124)), phongBi(82, 76, 1.1), virus(112, 56, 0.36), o(344, 42, 108, 74, 10, "#fff"), `<path d="M344 62h108" ${S}/>`, tron(357, 52, 3.5, C.do, false), tron(369, 52, 3.5, C.vang, false), duong("M398 72v20M388 84l10 10l10-10M382 104h32"), usb(240, 246, 1.15)),
  "thu-rac": khung(C.hongN, phongBi(120, 84, 0.9, C.vang), phongBi(218, 54, 0.8, C.hong), phongBi(330, 62, 0.95, C.mint), phongBi(398, 128, 0.75, C.xanh), phongBi(84, 158, 0.7), duong("M150 158h180l-16 116q-1 10-12 10H178q-11 0-12-10z", C.tim), o(138, 142, 204, 22, 10, C.tim), phongBi(212, 128, 0.85, "#fff"), phongBi(284, 122, 0.85, C.vang), chu(240, 232, "QUẢNG CÁO", 21), duong("M198 256h84")),
  "lua-dao": khung(C.xanhN, manHinh(240, 128, 270, 190, "", C.kem), chiecMatNa, duong("M352 60h84q14 0 14 14v30q0 14-14 14h-50l-18 18v-18h-16q-14 0-14-14V74q0-14 14-14z", "#fff"), chu(394, 86, "Mình là", 17), chu(394, 107, "bạn bạn mà!", 15), hoiCham(72, 130, 70)),
  "trung-thuong": khung(C.kem, dienThoai(240, 150, 170, 264, `${o(170, 62, 140, 150, 12, C.hongN)}${qua(240, 128, 1.15)}${chu(240, 194, "Bạn trúng", 18)}${vach(184, 232, 112)}${vach(184, 250, 74)}`), saoNho(120, 80, 1.6), saoNho(374, 100, 1.9, C.hong), saoNho(108, 210, 1.2, C.mint), hoiCham(392, 226, 70)),
  "email-la": khung(C.timN, o(14, 12, 452, 276, 18, "#fff"), [[39, "Người gửi:", "Quà Tặng 24h"], [87, "Tiêu đề:", "Chúc mừng em!"], [141, "", "Xin chào bạn nhỏ,"], [189, "", "Hãy gửi mật khẩu để nhận quà."], [237, "", "Chúc một ngày vui!"]].map(([y, a, b]) => `${o(28.8, y as number, 422.4, 39, 10, a ? C.timN : "#fffdf7")}${a ? chu(44, (y as number) + 26, a as string, 19, trai) + `<text x="150" y="${(y as number) + 26}" font-size="19" font-weight="600" ${FONT}>${b}</text>` : `<text x="44" y="${(y as number) + 26}" font-size="20" font-weight="700" ${FONT}>${b}</text>`}`).join("")),

  /* Bài 2 */
  "chia-khoa": khung(C.kem, saoNho(90, 70, 1.4), saoNho(400, 230, 1.4, C.mint), nhom(160, 150, 1.5, tron(-28, 0, 30, C.vang), tron(-28, 0, 12, C.kem), duong("M2 -8h76v32h-14v-14h-10v12h-14v-12H2z", C.vang)), nhom(364, 146, 1.7, duong("M-20 -14v-14a20 20 0 0 1 40 0v14"), duong("M0 50C-54 12 -36 -28 0 -10C36 -28 54 12 0 50Z", C.hong), tron(0, 10, 6, NET, false), `<path d="M0 10v14" stroke="${NET}" stroke-width="6" stroke-linecap="round"/>`)),
  "mat-khau-manh": khung(C.xanhN, [["MV", 82, C.hong], ["eoang", 187, C.mint], ["5829", 293, C.vang], ["# !", 398, C.tim]].map(([t, x, m]) => `${o((x as number) - 44, 64, 88, 104, 18, m as string)}${chu(x as number, 126, t as string, 27)}`).join(""), chu(240, 42, "Ví dụ: MeoVang5829#!", 24), chu(240, 282, "Chỉ là ví dụ, đừng dùng thật nhé!", 17)),
  "nhieu-o-khoa": khung(C.mintN, nhom(240, 82, 1.2, tron(-44, 0, 24, C.vang), tron(-44, 0, 9, C.mintN), duong("M-20 -6h74v24h-12v-11h-9v9h-12v-9h-41z", C.vang)), `<path d="M180 126L112 168M240 132v34M300 126l68 42" stroke="${NET}" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/>`, oKhoa(100, 222, 1.5, C.hong), oKhoa(240, 222, 1.5, C.xanh), oKhoa(380, 222, 1.5, C.tim), hoiCham(430, 92, 70)),
  "bi-mat": khung(C.hongN, banTren(150, 120, 1.5, C.mint, "dai"), chiThe("M196 250Q190 190 160 158", "#ffe0c7", 13), nhom(340, 160, 1, o(-66, -84, 132, 168, 14, C.tim), `<path d="M-46 -84v168" ${S}/>`, oKhoa(12, -8, 1.2), `<path d="M-14 48h52" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`), saoNho(262, 60, 1.3)),
  "choi-ho": khung(C.timN, banTren(130, 136, 1.4, C.hong, "ngan"), banTren(356, 136, 1.4, C.mint, "dai"), nhom(130, 236, 0.9, o(-52, -28, 104, 56, 18, C.xanh), `<path d="M-32 0h20M-22 -10v20" ${S}/>`, tron(22, -6, 6, C.do), tron(36, 8, 6, C.vang)), duong("M232 36h104q16 0 16 16v24q0 16-16 16h-62l-20 18v-18h-22q-16 0-16-16V52q0-16 16-16z", "#fff"), chu(284, 72, "Mật khẩu là gì?", 17)),
  "o-mat-khau": khung(C.mintN, o(62, 14, 356, 272, 22, "#fff"), chu(240, 62, "Đăng nhập", 28), o(100.8, 93, 278.4, 45, 10, C.timN), chu(116, 122, "ban_nho_5a", 20, trai), o(100.8, 156, 216, 45, 10, C.timN), [124, 146, 168, 190, 212, 234].map((x) => tron(x, 179, 6, NET, false)).join(""), o(321.6, 156, 57.6, 45, 10, C.timN), mat_(350, 178.5, 0.6), o(148.8, 225, 182.4, 45, 20, C.hong), chu(240, 255, "Đăng nhập", 21)),
  "bon-mat-khau": khung(C.timN, [["87654321", 24, 30, C.hong], ["hocsinh", 254.4, 30, C.mint], ["Lan2016", 24, 162, C.vang], ["Rong8!Bay3?Cao", 254.4, 162, C.xanh]].map(([t, x, y, m]) => `${o(x as number, y as number, 201.6, 108, 18, "#fff")}${o((x as number) + 12, (y as number) + 12, 177.6, 26, 9, m as string)}${oKhoa((x as number) + 100, (y as number) + 25, 0.42, "#fff")}${chu((x as number) + 100.8, (y as number) + 80, t as string, 21)}`).join("")),

  /* Bài 3 */
  "man-hinh-khoa": khung(C.xanhN, nhom(240, 146, 1, o(-130, -100, 260, 200, 22, C.tim), o(-114, -84, 228, 168, 10, C.kem), oKhoa(0, -12, 1.7), [-36, -12, 12, 36].map((x) => tron(x, 62, 6, NET, false)).join("")), saoNho(70, 80, 1.3), saoNho(410, 220, 1.5, C.hong)),
  "cach-mo-khoa": khung(C.kem, nhom(86, 122, 1, o(-52, -70, 104, 140, 16, "#fff"), [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => tron(-28 + (i % 3) * 28, -42 + Math.floor(i / 3) * 30, 10, i % 2 ? C.hong : C.mint)).join(""), tron(0, 48, 10, C.vang)), vanTay(240, 122, 1.45), nhom(394, 122, 1, `<path d="M-52 -38v-18q0-10 10-10h18M52 -38v-18q0-10-10-10H24M-52 38v18q0 10 10 10h18M52 38v18q0 10-10 10H24" fill="none" ${S}/>`, dauNguoi(0, 2, 36, "ngan"))),
  "cap-nhat": khung(C.mintN, dienThoai(240, 150, 158, 256, `<g transform="translate(240 140)"><path d="M34 -14A38 38 0 1 0 38 8" fill="none" stroke="${NET}" stroke-width="18" stroke-linecap="round"/><path d="M34 -14A38 38 0 1 0 38 8" fill="none" stroke="#5cc79c" stroke-width="9" stroke-linecap="round"/><path d="M44 -36L40 -4L14 -18Z" fill="#5cc79c" ${S}/></g>${o(184, 212, 112, 20, 10, "#eee8f5")}${o(184, 212, 76, 20, 10, C.mint)}`), saoNho(118, 90, 2), saoNho(366, 80, 1.5, C.hong), saoNho(384, 208, 2.1), saoNho(104, 220, 1.2, C.tim)),
  "hoi-cap-nhat": khung(C.hongN, nhom(216, 142, 1, o(-130, -96, 260, 192, 22, C.tim), o(-114, -80, 228, 160, 10, "#fff"), o(-88, -50, 176, 74, 14, C.mintN), chu(0, -18, "Có bản mới!", 21), vach(-58, 4, 116), o(-62, 38, 54, 26, 13, "#e3dcea"), o(10, 38, 54, 26, 13, C.mint)), duong("M346 150h34q30 0 30 34v40", "none"), nhom(410, 236, 1, o(-18, -12, 36, 34, 8, C.vang), duong("M-8 -12v-14M8 -12v-14")), duong("M62 44l-16 24h14l-8 22l22-28H60z", C.vang)),
  "roi-may": khung(C.timN, `<path d="M0 232h480v40q0 28-28 28H28q-28 0-28-28z" fill="#e6dbf7"/>`, o(48, 196, 260, 15, 7, "#f2d3a8"), duong("M70 212v68M286 212v68"), manHinh(160, 110, 150, 106, `${vach(104, 88, 76)}${vach(104, 108, 54)}${vach(104, 128, 66)}`), o(224, 182, 62, 13, 6, "#fff"), nhom(366, 0, 1, o(-34, 96, 68, 80, 16, C.hong), o(-42, 184, 84, 18, 9, C.hong), duong("M0 204v44M-30 262l30-14l30 14")), o(410, 34, 54, 92, 8, C.mint), tron(452, 84, 4, NET, false)),
  "cai-dat-may": khung(C.timN, chu(240, 38, "Cài đặt", 26), dongCaiDat(54, 42, duong("M54 70q14-12 28 0M60 78q8-7 16 0") + tron(68, 86, 2.5, NET, false), "Wi-Fi", muiTen(75)), dongCaiDat(102, 42, duong("M56 118h7l9-8v26l-9-8h-7zM80 116q6 7 0 14", C.vang), "Âm thanh", muiTen(123)), dongCaiDat(150, 42, `<path d="M79 165a13 13 0 1 0 2 10" fill="none" ${S}/>${duong("M83 156v11h-11")}`, "Cập nhật phần mềm", muiTen(171)), dongCaiDat(198, 42, anhChup(68, 219, 0.38), "Hình nền", muiTen(219)), dongCaiDat(246, 42, tron(68, 267, 12, C.xanh) + duong("M56 267h24M68 255q-9 12 0 24M68 255q9 12 0 24"), "Ngôn ngữ", muiTen(267))),

  /* Bài 4 */
  "xin-quyen": khung(C.mintN, dienThoai(240, 150, 196, 276, `${o(164, 74, 152, 148, 16, C.kem)}${ghim(240, 112, 0.8)}${chu(240, 166, "Dùng vị trí?", 18)}${o(172, 180, 64, 30, 12, "#e3dcea")}${o(244, 180, 64, 30, 12, C.mint)}${chu(204, 200, "Từ chối", 14)}${chu(276, 200, "Cho phép", 13)}`), mayAnh(84, 110, 0.9), micro(392, 120, 1.1), hoiCham(90, 222, 60), hoiCham(400, 232, 60)),
  "ba-quyen": khung(C.kem, tron(86, 126, 62, C.hongN), ghim(86, 128, 1.35), tron(240, 126, 62, C.timN), mayAnh(240, 126, 1.2), tron(394, 126, 62, C.mintN), micro(394, 128, 1.35)),
  "den-pin": khung("#dcd3f3", `<path d="M250 92L470 16V236L250 156Z" fill="#fff6c9" opacity=".95"/>`, nhom(170, 124, 1, o(-92, -46, 184, 92, 20, C.tim), o(-72, -32, 130, 64, 8, "#fff"), tron(-7, 0, 21, C.vang) + duong("M-7 -12v11M-15 -6a11 11 0 1 0 16 0"), tron(78, 0, 8, "#fff6c9")), ghim(388, 124, 1.5), hoiCham(430, 92, 54), chu(170, 222, "Đèn pin", 24)),
  "cong-tac-quyen": khung(C.xanhN, o(96, 24, 288, 252, 22, "#fff"), chu(240, 62, "Quyền của ứng dụng", 21), ghim(138, 104, 0.5), chu(172, 111, "Vị trí", 20, trai), congTac(340, 104, false), mayAnh(138, 168, 0.5), chu(172, 175, "Camera", 20, trai), congTac(340, 168, true), micro(138, 232, 0.55), chu(172, 239, "Micro", 20, trai), congTac(340, 232, true), `<path d="M420 190l-44-66" ${S}/>`, duong("M372 118l24 8l-17 13z", C.vang)),
  "to-mau": khung(C.hongN, nhom(206, 150, 1, o(-150, -106, 300, 212, 22, C.tim), o(-134, -90, 268, 180, 10, "#fff"), tron(-40, -6, 38, C.vang), [0, 1, 2, 3, 4, 5].map((i) => tron(-40 + 46 * Math.cos((i * Math.PI) / 3), -6 + 46 * Math.sin((i * Math.PI) / 3), 20, i % 2 ? C.hong : "#fff")).join(""), tron(-40, -6, 24, C.vang), [C.do, C.mint, C.xanh, C.vang].map((m, i) => tron(94, -60 + i * 40, 14, m)).join("")), tron(408, 118, 48, "#fff"), micro(408, 120, 1.05), hoiCham(430, 230, 70)),
  "cai-dat-quyen": khung(C.mintN, chu(240, 42, "Quyền của ứng dụng", 25), [[60, ghim(70, 86, 0.5), "Vị trí"], [117, mayAnh(70, 142, 0.5), "Camera"], [174, micro(70, 200, 0.56), "Micro"], [231, danhBa(70, 257, 0.55), "Danh bạ"]].map(([y, i, t]) => dongCaiDat(y as number, 51, i as string, t as string, congTac(402, (y as number) + 25.5, true))).join("")),
  "bt-vi-tri": khung(C.hongN, ghim(240, 150, 2.8)),
  "bt-micro": khung(C.mintN, micro(240, 154, 3)),
  "bt-danh-ba": khung(C.kem, danhBa(240, 150, 3)),
  "bt-anh": khung(C.xanhN, anhChup(240, 150, 3)),

  /* Bài 5 */
  "moi-lung": khung(C.hongN, ngoi("gu", C.vang, "ngan"), `<path d="M108 108l-20-14M98 138H72M108 168l-20 14" stroke="${C.do}" stroke-width="7" stroke-linecap="round"/>`),
  "tu-the-dung": khung(C.mintN, ngoi("dung", C.hong, "dai")),
  "quy-tac-20": khung(C.xanhN, tron(92, 128, 58, "#fff"), duong("M92 92v36l24 14"), chu(92, 230, "20 phút", 24), nhom(240, 172, 1, duong("M0 12v-46", C.nau, `style="stroke-width:12"`), tron(-24, -52, 26, "#8fd3a6"), tron(24, -52, 26, "#8fd3a6"), tron(0, -78, 30, "#8fd3a6"), duong("M-64 14h128")), chu(240, 230, "xa 6 mét", 24), mat_(390, 128, 1.5), chu(390, 230, "20 giây", 24)),
  "gio-ngu": khung("#cfc8f2", nhom(392, 76, 1, `<path d="M0 -36A36 36 0 1 0 34 14A30 30 0 0 1 0 -36Z" fill="${C.vang}" ${S}/>`), saoNho(300, 52, 0.9), saoNho(70, 60, 1.1), saoNho(330, 118, 0.7), o(40, 196, 270, 60, 16, C.hong), o(34, 142, 22, 130, 9, C.nau), o(298, 184, 20, 88, 9, C.nau), o(62, 168, 88, 42, 18, "#fff"), dauNguoi(108, 168, 32, "ngan", "ngu"), duong("M134 204q84-26 166 0v46H134z", C.mint), chu(182, 142, "z z z", 28), o(364, 190, 92, 74, 12, C.kem), o(390, 166, 40, 50, 8, C.tim), o(358, 210, 104, 54, 10, C.vang), chu(410, 245, "Ngủ nhé", 18)),
  "moi-mat": khung(C.kem, manHinh(338, 128, 190, 140, `${vach(266, 92, 110)}${vach(266, 116, 80)}${vach(266, 140, 100)}${vach(266, 164, 60)}`), banTren(130, 128, 1.5, C.xanh, "ngan", "moi"), chiThe("M76 244Q66 190 104 148", "#ffe0c7", 13), `<path d="M196 76l14-12M206 100h18" stroke="${C.do}" stroke-width="6" stroke-linecap="round"/>`),
  "ba-tu-the": khung(C.timN, ([["A", "gu", C.vang, "ngan", 9.6], ["B", "dung", C.hong, "dai", 165.6], ["C", "nga", C.mint, "ngan", 321.6]] as const).map(([t, k, ao, toc, x]) => `${o(x, 30, 148.8, 240, 16, "#fff")}${tron(x + 24, 56, 16, C.vang)}${chu(x + 24, 63, t, 20)}${`<svg x="${x + 2}" y="84" width="144.8" height="172" viewBox="${k === "nga" ? 72 : 88} 0 ${k === "nga" ? 350 : 318} 300" preserveAspectRatio="xMidYMid meet">${ngoi(k, ao, toc)}</svg>`}`).join("")),

  /* Đảo */
  "dao-1": dao(C.xanh, "#7fbdf0", cay(60, 118), nhom(150, 76, 0.62, manHinh(0, 0, 130, 90, tim(0, 4, 1.6)))),
  "dao-2": dao(C.mint, "#73cfa6", cay(240, 116), nhom(150, 74, 0.9, o(-52, -32, 104, 64, 12, "#fff"), dauNguoi(-26, -4, 17, "ngan"), vach(4, -12, 34), vach(4, 8, 26))),
  "dao-3": dao(C.tim, "#ab90de", cay(58, 120, 0.9), nhom(150, 70, 1, duong("M18 20l26 28", "none", `style="stroke-width:13"`), tron(0, 0, 32, C.xanhN), `<path d="M-14 -10q5-10 15-11" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`)),
  "dao-4": dao(C.hong, "#ef7fa6", cay(244, 118, 0.9), nhom(150, 78, 1, duong("M-46 0C-46 -38 46 -44 48 -4C48 18 22 8 18 20C14 36 -46 36 -46 0Z", C.kem), tron(-24, -6, 8, C.do), tron(-4, -18, 8, C.vang), tron(20, -14, 8, C.mint), tron(-18, 14, 8, C.xanh))),
  "dao-5": dao(C.vang, "#f0c14a", cay(58, 120, 0.9), phongBi(150, 74, 1.3), tim(150, 88, 1)),
  "dao-6": dao("#ffcfa0", "#f0a862", cay(244, 118, 0.9), nhom(150, 76, 0.9, o(-50, -30, 50, 60, 6, C.mint), o(0, -30, 50, 60, 6, C.hong), tron(0, 0, 11, C.mint), `<path d="M-3 -9v18" stroke="${C.mint}" stroke-width="7"/>`)),
  "dao-7": dao("#b9e3ae", "#86c978", cay(60, 120, 0.9), nhom(150, 72, 0.95, duong("M0 -44Q24 -28 46 -32Q50 24 0 46Q-50 24 -46 -32Q-24 -28 0 -44Z", C.xanh), oKhoa(0, -2, 0.85))),
  "dao-thi": dao("#ffc4d8", "#f58fb2", co(60, 126), co(238, 126), nhom(150, 72, 1, duong("M-26 -34h52v20q0 26-26 30q-26-4-26-30z", C.vang), duong("M-26 -28h-14q0 22 18 24M26 -28h14q0 22-18 24M0 16v14M-18 32h36"), saoNho(0, -12, 0.8, "#fff"))),
};
