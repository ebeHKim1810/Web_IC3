"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { goi } from "./goi-api";

export function NutBatDau({ loai, noiId, className = "nut nut-chinh", children }: { loai: "luyen-tap" | "test"; noiId: string; className?: string; children: React.ReactNode }) {
  const r = useRouter();
  const [dang, setDang] = useState(false);
  const [loi, setLoi] = useState("");
  return (
    <>
      <button type="button" className={className} disabled={dang} onClick={async () => {
        setDang(true);
        setLoi("");
        try {
          const { id } = await goi<{ id: string }>("/api/luot", { loai, noiId });
          r.push(`/lam/${id}`);
        } catch (e) {
          setLoi((e as Error).message);
          setDang(false);
        }
      }}>{dang ? "Đang mở…" : children}</button>
      {loi ? <p role="alert" className="text-hong-dam font-extrabold">{loi}</p> : null}
    </>
  );
}
