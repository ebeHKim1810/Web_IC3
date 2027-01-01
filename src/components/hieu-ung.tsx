"use client";

import { useMemo } from "react";

const MAU = ["#f9a8c4", "#ffdf7e", "#a9e5cb", "#cdb8ee", "#a9d6f7"];
// Dãy số giả ngẫu nhiên cố định để component luôn thuần.
const so = (i: number, k: number) => ((Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1 + 1) % 1;

/** Pháo giấy khi thắng. Tự ẩn khi người dùng chọn giảm chuyển động. */
export function PhaoGiay({ soManh = 70 }: { soManh?: number }) {
  const manh = useMemo(() => Array.from({ length: soManh }, (_, i) => ({
    left: `${so(i, 1) * 100}%`, width: 8 + so(i, 2) * 9, height: 10 + so(i, 3) * 12,
    background: MAU[i % MAU.length], borderRadius: i % 3 === 0 ? "50%" : 3,
    "--lech": `${(so(i, 4) - 0.5) * 220}px`, "--xoay": `${so(i, 5) * 900}deg`,
    "--lau": `${2.4 + so(i, 6) * 2.2}s`, "--cho": `${so(i, 7) * 0.9}s`,
  })), [soManh]);
  return <div aria-hidden>{manh.map((m, i) => <span key={i} className="manh-giay" style={m as React.CSSProperties} />)}</div>;
}

export const Dau = ({ dung, className = "size-7" }: { dung: boolean; className?: string }) => (
  <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden>
    <circle cx="12" cy="12" r="11" fill={dung ? "#17694a" : "#b3265a"} />
    <path d={dung ? "M6.5 12.5l3.8 3.8 7.2-8" : "M8 8l8 8M16 8l-8 8"} stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);

export const Sao = ({ className = "size-7" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={`inline shrink-0 ${className}`} aria-hidden>
    <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.3l-5.9 3.2 1.2-6.5L2.5 9.4l6.6-.9z" fill="#ffd95a" stroke="#43325a" strokeWidth="1.8" strokeLinejoin="round" />
  </svg>
);

export const ThanhTien = ({ phanTram, nhan }: { phanTram: number; nhan: string }) => (
  <div className="h-4 rounded-full bg-white border-2 border-muc overflow-hidden" role="progressbar" aria-valuenow={phanTram} aria-valuemin={0} aria-valuemax={100} aria-label={nhan}>
    <div className="h-full bg-hong transition-[width] duration-500" style={{ width: `${phanTram}%` }} />
  </div>
);
