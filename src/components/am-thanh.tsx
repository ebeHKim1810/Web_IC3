"use client";

import { useEffect, useSyncExternalStore } from "react";

/* Âm thanh tạo bằng Web Audio, không cần tải file nào. */
type Not = [tanSo: number, tu: number, dai: number, kieu?: OscillatorType, to?: number];
const AM: Record<string, Not[]> = {
  bam: [[520, 0, 0.06, "sine", 0.5], [780, 0.03, 0.07, "sine", 0.35]],
  lat: [[380, 0, 0.08, "triangle"], [640, 0.07, 0.1, "triangle"]],
  dat: [[440, 0, 0.05, "triangle"], [330, 0.05, 0.08, "triangle"]],
  dung: [[659, 0, 0.12], [784, 0.1, 0.12], [1047, 0.2, 0.26]],
  sai: [[392, 0, 0.16, "sine"], [330, 0.15, 0.26, "sine"]],
  thang: [[523, 0, 0.14], [659, 0.13, 0.14], [784, 0.26, 0.14], [1047, 0.39, 0.2], [784, 0.56, 0.12], [1047, 0.68, 0.45], [1319, 0.68, 0.45, "sine", 0.5]],
  // Chưa đạt: giai điệu nhẹ, đi lên ở cuối để động viên.
  "co-len": [[440, 0, 0.18, "sine"], [392, 0.18, 0.18, "sine"], [440, 0.38, 0.18, "sine"], [523, 0.56, 0.4, "sine"]],
  sao: [[1047, 0, 0.08], [1319, 0.08, 0.08], [1568, 0.16, 0.22]],
};
export type TenAm = "bam" | "lat" | "dat" | "dung" | "sai" | "thang" | "co-len" | "sao";

const KHOA = "ic3-am-thanh";
const nghe = new Set<() => void>();
const docBat = () => localStorage.getItem(KHOA) !== "tat";
let ctx: AudioContext | null = null;

export function phat(ten: TenAm) {
  if (typeof window === "undefined" || !docBat()) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    const t0 = ctx.currentTime + 0.01;
    for (const [f, tu, dai, kieu = "triangle", to = 1] of AM[ten]!) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = kieu;
      o.frequency.value = f;
      g.gain.setValueAtTime(0, t0 + tu);
      g.gain.linearRampToValueAtTime(0.13 * to, t0 + tu + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + tu + dai);
      o.connect(g).connect(ctx.destination);
      o.start(t0 + tu);
      o.stop(t0 + tu + dai + 0.03);
    }
  } catch {
    // Máy không hỗ trợ âm thanh thì bỏ qua.
  }
}

/** Phát tiếng "bấm" cho mọi nút và liên kết; nút nào có tiếng riêng thì đặt data-am="rieng". */
export function TiengBam() {
  useEffect(() => {
    const f = (e: MouseEvent) => {
      const n = (e.target as Element | null)?.closest("button, a, summary");
      if (n && !n.closest('[data-am="rieng"]')) phat("bam");
    };
    document.addEventListener("click", f);
    return () => document.removeEventListener("click", f);
  }, []);
  return null;
}

export function useAmThanh() {
  const bat = useSyncExternalStore((cb) => (nghe.add(cb), () => void nghe.delete(cb)), docBat, () => true);
  return [bat, () => {
    localStorage.setItem(KHOA, bat ? "tat" : "bat");
    if (bat) window.speechSynthesis?.cancel();
    nghe.forEach((f) => f());
  }] as const;
}

export function NutAmThanh() {
  const [bat, doi] = useAmThanh();
  return (
    <button type="button" onClick={doi} className="nut nut-nho !px-0 w-12" aria-pressed={bat} aria-label={bat ? "Tắt âm thanh" : "Bật âm thanh"} title={bat ? "Tắt âm thanh" : "Bật âm thanh"}>
      <svg viewBox="0 0 24 24" width="24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="var(--color-vang)" />
        {bat ? <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}
      </svg>
    </button>
  );
}

/* ----- Đọc to ----- */
const giongViet = () => window.speechSynthesis?.getVoices().find((v) => v.lang.toLowerCase().replace("_", "-").startsWith("vi"));
const ngheGiong = (cb: () => void) => {
  window.speechSynthesis?.addEventListener("voiceschanged", cb);
  return () => window.speechSynthesis?.removeEventListener("voiceschanged", cb);
};

/** Ẩn hẳn khi máy không có giọng tiếng Việt. */
export function NutDoc({ chu, giong, nho }: { chu: string; giong?: { cao: number; nhanh: number }; nho?: boolean }) {
  const co = useSyncExternalStore(ngheGiong, () => !!giongViet(), () => false);
  useEffect(() => () => window.speechSynthesis?.cancel(), [chu]);
  if (!co) return null;
  return (
    <button type="button" className={`nut nut-nho nut-mint ${nho ? "!px-0 w-12" : ""}`} aria-label="Đọc to" onClick={() => {
      const u = new SpeechSynthesisUtterance(chu);
      u.voice = giongViet() ?? null;
      u.lang = "vi-VN";
      u.pitch = giong?.cao ?? 1.1;
      u.rate = (giong?.nhanh ?? 1) * 0.95;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    }}>
      <svg viewBox="0 0 24 24" width="22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 5h11a5 5 0 0 1 0 10h-4l-5 4v-4H4z" fill="#fff" /><path d="M8 10h7" /></svg>
      {nho ? null : "Đọc to"}
    </button>
  );
}
