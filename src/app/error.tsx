"use client";

import { AnhNhanVat } from "@/components/nhan-vat";

export default function Loi({ reset }: { reset: () => void }) {
  return (
    <main className="min-h-dvh grid place-content-center justify-items-center gap-4 text-center p-6">
      <AnhNhanVat id="bip" tt="dong-vien" className="w-44" />
      <h1 className="text-3xl">Bíp gặp trục trặc nhỏ</h1>
      <p>Em thử lại nhé. Nếu vẫn lỗi, hãy báo thầy cô.</p>
      <button type="button" className="nut nut-chinh" onClick={reset}>Thử lại</button>
    </main>
  );
}
