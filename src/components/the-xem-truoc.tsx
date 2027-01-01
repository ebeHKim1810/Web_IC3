"use client";

import type { The } from "@/lib/noi-dung/schema";
import { NoiDungThe } from "./bai-hoc";

/** Thẻ bài học cho thầy cô xem: có sẵn mọi phản hồi, không cần gọi server. */
export function TheXemTruoc({ t }: { t: The }) {
  return (
    <>
      <NoiDungThe t={t} hoi={async (i) => (t.loai === "tinh-huong" ? t.luaChon[i]! : { tot: false, phanHoi: "" })} />
      {t.loai === "tinh-huong" ? <ul className="mt-3 text-[.9rem] grid gap-1">{t.luaChon.map((l) => <li key={l.chu}><b>{l.tot ? "✓" : "✗"} {l.chu}:</b> {l.phanHoi}</li>)}</ul> : null}
      {t.loai === "lat" ? <p className="mt-3 text-[.9rem]"><b>Mặt sau:</b> {t.sau}</p> : null}
      {t.loai === "cham" ? <ul className="mt-3 text-[.9rem]">{t.diem.map((d) => <li key={d.nhan}><b>{d.nhan}:</b> {d.chu}</li>)}</ul> : null}
    </>
  );
}
