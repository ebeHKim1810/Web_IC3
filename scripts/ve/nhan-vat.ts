/** Vẽ 8 nhân vật gốc: đầu to, thân nhỏ, má hồng, nét mềm. Khung 240×260. */
export type TT = "chao" | "goi-y" | "vui" | "dong-vien" | "tinh";
const NET = "#5a4668";
const S = `stroke="${NET}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;

const CSS = `<style>
.nhun{animation:nhun 2.6s ease-in-out infinite}
.nhay{animation:nhay .8s ease-in-out infinite}
.chop{transform-box:fill-box;transform-origin:center;animation:chop 4s infinite}
.vay{transform-box:view-box;transform-origin:166px 184px;animation:vay 1s ease-in-out infinite}
.sang{animation:sang 1.6s ease-in-out infinite}
.dap{transform-box:fill-box;transform-origin:center;animation:dap 1.1s ease-in-out infinite}
.vo{transform-box:fill-box;transform-origin:center;animation:vo .35s ease-in-out infinite}
@keyframes nhun{50%{transform:translateY(-4px)}}
@keyframes nhay{50%{transform:translateY(-10px)}}
@keyframes chop{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
@keyframes vay{50%{transform:rotate(-16deg)}}
@keyframes sang{50%{opacity:.35}}
@keyframes dap{50%{transform:scale(1.18)}}
@keyframes vo{50%{transform:scaleX(.8)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>`;

const chi = (d: string, mau: string, day = 19) =>
  `<path d="${d}" fill="none" stroke="${NET}" stroke-width="${day + 9}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${mau}" stroke-width="${day}" stroke-linecap="round"/>`;

/** Hai tay theo từng trạng thái; `cam` là đồ vật cầm ở tay phải. */
function tay(tt: TT, mau: string, cam: (x: number, y: number) => string = () => "") {
  const P: Record<TT, [string, string, number, number]> = {
    chao: ["M80 186Q62 196 58 212", "M162 184Q194 178 208 146", 208, 146],
    tinh: ["M80 186Q62 196 58 212", "M162 184Q194 178 208 146", 208, 146],
    "goi-y": ["M80 186Q58 190 66 212", "M162 184Q190 180 202 152", 202, 152],
    vui: ["M80 184Q46 178 32 146", "M160 184Q194 178 208 146", 208, 146],
    "dong-vien": ["M78 186Q70 208 96 210", "M162 186Q170 208 146 210", 152, 208],
  };
  const [t, p, x, y] = P[tt];
  return `${chi(t, mau)}<g class="${tt === "chao" ? "vay" : ""}">${cam(x, y)}${chi(p, mau)}</g>`;
}

const sao = (x: number, y: number, r: number, mau: string) => {
  const d = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2, k = i % 2 ? r * 0.48 : r;
    return `${(x + k * Math.cos(a)).toFixed(1)} ${(y + k * Math.sin(a)).toFixed(1)}`;
  }).join("L");
  return `<path class="dap" d="M${d}Z" fill="${mau}" stroke="${NET}" stroke-width="3.5" stroke-linejoin="round"/>`;
};
export const tim = (x: number, y: number, k: number, mau = "#ff7fa6") =>
  `<path d="M${x} ${y + 9 * k}C${x - 16 * k} ${y - 2 * k} ${x - 9 * k} ${y - 14 * k} ${x} ${y - 5 * k}C${x + 9 * k} ${y - 14 * k} ${x + 16 * k} ${y - 2 * k} ${x} ${y + 9 * k}Z" fill="${mau}" stroke="${NET}" stroke-width="3.5" stroke-linejoin="round"/>`;
const den = (x: number, y: number) =>
  `<g><circle class="sang" cx="${x}" cy="${y}" r="27" fill="#fff0a8" opacity=".8"/><path d="M${x - 8} ${y + 14}c0-7-8-9-8-19a16 16 0 0 1 32 0c0 10-8 12-8 19z" fill="#ffd95a" stroke="${NET}" stroke-width="4" stroke-linejoin="round"/><path d="M${x - 6} ${y + 21}h12" ${S}/></g>`;
const hieuUng = (tt: TT) =>
  tt === "goi-y" ? den(212, 62)
  : tt === "vui" ? sao(26, 84, 14, "#ffd95a") + sao(216, 78, 16, "#ffd95a") + sao(204, 30, 9, "#b8ecd6") + sao(38, 36, 9, "#f9a8c4")
  : tt === "dong-vien" ? `<g class="dap">${tim(212, 62, 1.5)}</g>` : "";

type Mat = { x?: number; y?: number; lim?: boolean; r?: number; mieng?: boolean };
/** Mắt, miệng, má hồng. */
function mat(tt: TT, { x = 30, y = 104, lim = false, r = 9.5, mieng = true }: Mat = {}) {
  const [a, b] = [120 - x, 120 + x];
  const mo = (c: number) => {
    if (tt === "vui") return `<path d="M${c - 11} ${y + 4}q11 -15 22 0" fill="none" ${S}/>`;
    const nhin = tt === "goi-y" ? -3 : 0;
    return `<g class="chop"><ellipse cx="${c}" cy="${y}" rx="${r}" ry="${r + 2}" fill="${NET}"/><circle cx="${c + 3}" cy="${y - 4 + nhin}" r="3.6" fill="#fff"/><circle cx="${c - 3}" cy="${y + 4}" r="1.8" fill="#fff"/>${lim && tt !== "goi-y" ? `<path d="M${c - r - 3} ${y - 5}h${2 * r + 6}" ${S}/>` : ""}</g>`;
  };
  const my = y + 15;
  const m = !mieng ? "" : tt === "vui" ? `<path d="M106 ${my}h28q-2 19 -14 19t-14 -19z" fill="#e8647f" ${S}/>`
    : tt === "goi-y" ? `<ellipse cx="120" cy="${my + 4}" rx="6" ry="7" fill="#e8647f" ${S}/>`
    : `<path d="M108 ${my}q12 13 24 0" fill="none" ${S}/>`;
  return `${mo(a)}${mo(b)}<ellipse cx="${a - 16}" cy="${y + 18}" rx="12" ry="8" fill="#ff9db8" opacity=".75"/><ellipse cx="${b + 16}" cy="${y + 18}" rx="12" ry="8" fill="#ff9db8" opacity=".75"/>${m}`;
}
const chan = (mau: string) => `<ellipse cx="100" cy="238" rx="17" ry="11" fill="${mau}" ${S}/><ellipse cx="140" cy="238" rx="17" ry="11" fill="${mau}" ${S}/>`;
const than = (mau: string, bung = "") => `<ellipse cx="120" cy="198" rx="46" ry="42" fill="${mau}" ${S}/>${bung}`;
const dau = (mau: string, rx = 74, ry = 62) => `<ellipse cx="120" cy="100" rx="${rx}" ry="${ry}" fill="${mau}" ${S}/>`;

type Ve = (tt: TT) => string;
const VE: Record<string, Ve> = {
  bip: (tt) => {
    const m = "#bfe3fa";
    const man = tt === "vui" || tt === "dong-vien" ? tim(120, 202, 1.1) : tt === "goi-y" ? `<text x="120" y="212" text-anchor="middle" font-size="30" font-weight="900" fill="${NET}" font-family="Nunito,Arial">?</text>` : `<path d="M99 202h10l6-10 9 20 6-10h11" fill="none" stroke="#3aa17e" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    return `${chi("M160 224Q196 232 194 204", m, 12)}${chan(m)}
      <rect x="76" y="156" width="88" height="82" rx="30" fill="${m}" ${S}/>${tay(tt, m)}
      <rect x="92" y="180" width="56" height="42" rx="12" fill="#e9fff4" stroke="${NET}" stroke-width="4"/>${man}
      <path d="M120 42V20" ${S}/><circle class="sang" cx="120" cy="14" r="16" fill="#fff0a8" opacity=".9"/><circle cx="120" cy="14" r="9" fill="#ffd95a" stroke="${NET}" stroke-width="4"/>
      <path d="M58 68L56 22Q84 28 98 48Z" fill="${m}" ${S}/><path d="M182 68L184 22Q156 28 142 48Z" fill="${m}" ${S}/><path d="M67 54l-1-18q11 4 17 11z" fill="#f9a8c4"/><path d="M173 54l1-18q-11 4-17 11z" fill="#f9a8c4"/>
      <rect x="46" y="42" width="148" height="118" rx="54" fill="${m}" ${S}/><rect x="62" y="68" width="116" height="74" rx="34" fill="#f4fbff"/>
      ${mat(tt)}<path d="M36 112l16 3M36 128l16-2M204 112l-16 3M204 128l-16-2" stroke="${NET}" stroke-width="4" stroke-linecap="round"/>`;
  },
  bo: (tt) => {
    const m = "#dcb590";
    return `${chan("#b98d66")}${than(m, `<ellipse cx="120" cy="206" rx="28" ry="26" fill="#f2dcc2"/>`)}${tay(tt, m)}
      <circle cx="62" cy="58" r="15" fill="${m}" ${S}/><circle cx="178" cy="58" r="15" fill="${m}" ${S}/>
      <rect x="44" y="44" width="152" height="116" rx="52" fill="${m}" ${S}/>
      <ellipse cx="120" cy="126" rx="42" ry="28" fill="#f2dcc2" stroke="${NET}" stroke-width="4"/>
      ${mat(tt, { x: 44, y: 92, lim: true, mieng: false })}
      <ellipse cx="110" cy="114" rx="4.5" ry="3.5" fill="${NET}"/><ellipse cx="130" cy="114" rx="4.5" ry="3.5" fill="${NET}"/>
      ${tt === "vui" ? `<path d="M106 127h28q-2 17-14 17t-14-17z" fill="#e8647f" ${S}/>` : `<path d="M108 129q6 8 12 0q6 8 12 0" fill="none" ${S}/>`}
      <g><path d="M120 2C106 2 92 22 92 38a28 24 0 0 0 56 0C148 22 134 2 120 2z" fill="#7fbf6b" ${S}/><path d="M120 12c-8 0-18 15-18 27a18 15 0 0 0 36 0c0-12-10-27-18-27z" fill="#e4f2a8"/><circle cx="120" cy="38" r="9.5" fill="#a9744a" stroke="${NET}" stroke-width="3"/></g>
      <path d="M120 168l-26-13v26zM120 168l26-13v26z" fill="#f9a8c4" stroke="${NET}" stroke-width="4" stroke-linejoin="round"/><circle cx="120" cy="168" r="7" fill="#ff7fa6" stroke="${NET}" stroke-width="4"/>`;
  },
  soi: (tt) => {
    const m = "#cdb8ee";
    const lup = (x: number, y: number) => `<g transform="translate(${x} ${y})"><path d="M0 4L4 -20" stroke="${NET}" stroke-width="10" stroke-linecap="round"/><circle cx="8" cy="-38" r="19" fill="#dff3ff" fill-opacity=".85" stroke="${NET}" stroke-width="6"/><path d="M-1 -42q3-8 10-9" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
    return `<path d="M100 240l-8 8M100 240v10M100 240l8 8M140 240l-8 8M140 240v10M140 240l8 8" stroke="#f0a24a" stroke-width="6" stroke-linecap="round"/>
      ${than(m)}<path d="M76 190Q78 158 120 158T164 190Q168 226 150 236L120 200L90 236Q72 226 76 190Z" fill="#e3c08f" ${S}/><path d="M120 200L98 164M120 200L142 164" stroke="${NET}" stroke-width="4" stroke-linecap="round"/><circle cx="96" cy="206" r="3.5" fill="${NET}"/><circle cx="144" cy="206" r="3.5" fill="${NET}"/>
      ${tay(tt, "#e3c08f", tt === "goi-y" ? undefined : lup)}${tt === "goi-y" ? lup(64, 214) : ""}
      <path d="M52 84L46 26Q76 32 92 48ZM188 84L194 26Q164 32 148 48Z" fill="${m}" ${S}/>${dau(m)}
      <circle cx="90" cy="100" r="31" fill="#fff8e6" stroke="${NET}" stroke-width="4"/><circle cx="150" cy="100" r="31" fill="#fff8e6" stroke="${NET}" stroke-width="4"/>
      ${mat(tt, { y: 100, r: 13, mieng: false })}<path d="M110 114h20l-10 ${tt === "vui" ? 22 : 16}z" fill="#ffc36b" ${S}/><path d="M108 56q12 8 24 0" fill="none" stroke="#a98fd6" stroke-width="5" stroke-linecap="round"/>`;
  },
  muc: (tt) => {
    const m = "#f9a8c4";
    const but = (x: number, y: number, g: number, mau: string, co = false) =>
      `<g transform="translate(${x} ${y}) rotate(${g})"><rect x="-5" y="-38" width="10" height="42" rx="4" fill="${co ? "#e3c08f" : mau}" stroke="${NET}" stroke-width="3.5"/>${co ? `<path d="M-7-38q0-16 7-22q7 6 7 22z" fill="${mau}" stroke="${NET}" stroke-width="3.5" stroke-linejoin="round"/>` : `<path d="M-5-38l5-12l5 12z" fill="#fff3d6" stroke="${NET}" stroke-width="3.5" stroke-linejoin="round"/>`}</g>`;
    const len = tt === "vui";
    const [yt, yp] = [len ? 142 : 176, tt === "tinh" || tt === "chao" || len || tt === "goi-y" ? 142 : 176];
    return `${but(28, yt, -18, "#8fd3b6", true)}<g class="${tt === "chao" ? "vay" : ""}">${but(212, yp, 16, "#ffd95a")}${chi(`M150 176Q196 ${yp + 42} 212 ${yp}`, m, 17)}</g>${chi(`M90 176Q44 ${yt + 42} 28 ${yt}`, m, 17)}
      ${but(46, 222, -44, "#a78bdb")}${but(194, 222, 36, "#7fc4f2", true)}
      ${chi("M96 186Q72 226 42 220", m, 17)}${chi("M144 186Q168 226 198 220", m, 17)}${chi("M106 190Q102 232 80 242", m, 17)}${chi("M134 190Q138 232 160 242", m, 17)}${chi("M116 192Q118 226 112 244", m, 15)}${chi("M125 192Q124 226 130 244", m, 15)}
      <path d="M44 104C44 50 78 24 120 24s76 26 76 80c0 48-26 92-76 92s-76-44-76-92z" fill="${m}" ${S}/>
      <circle cx="84" cy="52" r="8" fill="#fbc8da"/><circle cx="104" cy="40" r="5" fill="#fbc8da"/>${mat(tt, { y: 114 })}
      <path d="M132 26q34-22 52 6q-18 16-50 6z" fill="#8fd3b6" ${S}/><circle cx="166" cy="20" r="5" fill="${NET}"/>`;
  },
  "liu-lo": (tt) => {
    const m = "#a8dfae";
    return `<path d="M104 232l-14 20M120 236v18M136 232l14 20" stroke="${NET}" stroke-width="18" stroke-linecap="round"/><path d="M104 232l-14 20" stroke="#7fc4f2" stroke-width="9" stroke-linecap="round"/><path d="M120 236v18" stroke="#ffd95a" stroke-width="9" stroke-linecap="round"/><path d="M136 232l14 20" stroke="#f9a8c4" stroke-width="9" stroke-linecap="round"/>
      ${than(m, `<ellipse cx="120" cy="204" rx="28" ry="28" fill="#fff3c4"/>`)}<path d="M84 172L160 222" stroke="${NET}" stroke-width="10"/><path d="M84 172L160 222" stroke="#c98a5a" stroke-width="5"/>
      ${tay(tt, "#7fcf95")}
      <rect x="130" y="200" width="50" height="38" rx="9" fill="#dda878" ${S}/><path d="M130 206l25 17 25-17" fill="none" ${S}/>${tim(155, 226, 0.55)}
      <path d="M100 44Q82 14 92 4Q108 10 112 36Q112 6 126 0Q136 14 128 38Q140 16 154 18Q154 36 138 48Z" fill="#ffd95a" ${S}/>${dau(m, 72, 62)}
      <ellipse cx="88" cy="104" rx="25" ry="27" fill="#fff"/><ellipse cx="152" cy="104" rx="25" ry="27" fill="#fff"/>${mat(tt, { x: 32, y: 102, mieng: false })}
      ${tt === "vui" ? `<path d="M108 132q12 24 24 0z" fill="#e8647f" ${S}/>` : ""}<path d="M100 112Q120 94 140 112Q138 128 120 142Q102 128 100 112Z" fill="#ffb35c" ${S}/><path d="M102 117q18 8 36 0" fill="none" stroke="${NET}" stroke-width="3.5"/>`;
  },
  mat: (tt) => {
    const m = "#ffe08a";
    const canh = (d: string) => `<g class="vo"><path d="${d}" fill="#e3f4ff" fill-opacity=".92" ${S}/></g>`;
    const ghep = `<path d="M96 190h15q-5-13 9-13t9 13h15v15q13-5 13 9t-13 9v15H96v-15q-13 5-13-9t13-9z" fill="#8fd3b6" ${S}/>`;
    return `${canh("M84 176Q30 130 22 172Q22 208 84 194Z")}${canh("M156 176Q210 130 218 172Q218 208 156 194Z")}
      <path d="M120 236l-7 8h14z" fill="${NET}" ${S}/>${than(m)}<path d="M76 192q44 14 88 0M80 218q40 14 80 0" stroke="#7a5a4a" stroke-width="12" fill="none"/><ellipse cx="120" cy="198" rx="46" ry="42" fill="none" ${S}/>
      <g transform="translate(0 2) ${tt === "vui" ? "translate(0 0)" : ""}">${tt === "vui" ? "" : ghep}</g>
      ${tt === "vui" ? `<g transform="translate(24 30) scale(.8)">${ghep}</g>` : ""}${tay(tt, m)}
      <path d="M92 46Q82 18 64 16M148 46Q158 18 176 16" fill="none" ${S}/><circle cx="62" cy="16" r="9" fill="#f9a8c4" ${S}/><circle cx="178" cy="16" r="9" fill="#f9a8c4" ${S}/>${dau(m)}${mat(tt)}
      <path d="M96 48q24-12 48 0" fill="none" stroke="#fff6cf" stroke-width="8" stroke-linecap="round"/>`;
  },
  khien: (tt) => {
    const m = "#b9e3ae";
    return `${chan(m)}<path d="M120 150Q160 166 192 158Q196 224 120 250Q44 224 48 158Q80 166 120 150Z" fill="#7fb5e0" ${S}/>
      ${tay(tt, m)}<path d="M120 160Q142 170 164 166Q166 212 120 232Q74 212 76 166Q98 170 120 160Z" fill="#ffe9a8" ${S}/>
      <path d="M108 194v-7a12 12 0 0 1 24 0v7" fill="none" ${S}/><rect x="101" y="192" width="38" height="27" rx="8" fill="#f9a8c4" ${S}/><circle cx="120" cy="203" r="4" fill="${NET}"/><path d="M120 204v7" stroke="${NET}" stroke-width="4" stroke-linecap="round"/>
      ${dau(m, 72, 62)}<path d="M78 54q12-10 24-12M150 46q10 4 16 12" stroke="#93cf86" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="126" cy="54" r="6" fill="#93cf86"/>${mat(tt)}`;
  },
  bong: (tt) => {
    const m = "#ffd0e0";
    const mang = (k: 1 | -1) => [[-22, 66, -34], [-30, 98, -8], [-24, 130, 20]].map(([dx, y, g]) => {
      const x = k === 1 ? 50 + dx! * 0.4 : 190 - dx! * 0.4;
      return `<g transform="translate(${x} ${y}) scale(${k} 1) rotate(${-g!})"><path d="M10 0Q-16 -16 -34 -4Q-30 2 -36 8Q-16 16 10 8Z" fill="#ff8fb3" ${S}/></g>`;
    }).join("");
    return `${chi("M156 220Q196 236 204 210", m, 16)}${chan(m)}${than(m, `<ellipse cx="120" cy="206" rx="27" ry="25" fill="#fff1f6"/>`)}${tay(tt, m)}${mang(1)}${mang(-1)}${dau(m, 78, 62)}${mat(tt, { x: 38, y: 108, r: 8 })}
      <path d="M46 84Q120 50 194 84L190 52Q120 14 50 52Z" fill="#fff" ${S}/><path id="bd" d="M56 78Q120 47 184 78" fill="none"/>
      <text font-family="Nunito,'Segoe UI',Arial,sans-serif" font-weight="900" font-size="24" fill="#c2305f" text-anchor="middle"><textPath href="#bd" startOffset="50%">Cố lên!</textPath></text>
      <path d="M192 62l20-14M192 64l22 4" ${S}/>`;
  },
};

export function veNhanVat(id: string, tt: TT): string {
  const dong = tt !== "tinh";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -6 240 266">${dong ? CSS : ""}<ellipse cx="120" cy="252" rx="62" ry="7" fill="#5a4668" opacity=".13"/><g class="${tt === "vui" ? "nhay" : "nhun"}">${VE[id]!(tt)}</g>${hieuUng(tt)}</svg>\n`;
}
export const CAC_NHAN_VAT = Object.keys(VE);
