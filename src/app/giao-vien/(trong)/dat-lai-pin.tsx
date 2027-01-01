"use client";

import { useActionState } from "react";
import { hdDatLaiPin } from "../../hanh-dong";

export function DatLaiPin({ id }: { id: string }) {
  const [kq, gui, cho] = useActionState(hdDatLaiPin, null);
  return (
    <form action={gui} className="text-right" onSubmit={(e) => { if (!confirm("Đặt mã PIN mới cho học sinh này?")) e.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      {kq?.pin ? <p role="status">PIN mới: <b className="text-xl tracking-widest text-hong-dam">{kq.pin}</b></p> : kq?.loi ? <p role="alert">{kq.loi}</p> : null}
      <button className="nut nut-nho" disabled={cho}>Đặt lại PIN</button>
    </form>
  );
}
