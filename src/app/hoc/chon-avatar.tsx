"use client";

import { useTransition } from "react";
import { AnhNhanVat } from "@/components/nhan-vat";
import { nhanVatGoc } from "@/lib/nhan-vat";
import { hdDoiAvatar } from "../hanh-dong";

export function ChonAvatar({ dang }: { dang: string }) {
  const [cho, chay] = useTransition();
  return (
    <details className="the p-4">
      <summary className="min-h-12 flex items-center justify-center font-black cursor-pointer text-lg">Đổi bạn đồng hành</summary>
      <div className="grid grid-cols-4 md:grid-cols-8 gap-2 mt-3">
        {nhanVatGoc.map((n) => (
          <button key={n.id} type="button" disabled={cho} aria-pressed={n.id === dang} data-chon={n.id === dang} className="lua-chon !p-1.5 !text-center" onClick={() => chay(() => hdDoiAvatar(n.id))}>
            <AnhNhanVat id={n.id} tinh className="w-full max-w-24 mx-auto" /><span className="text-[.85rem]">{n.ten}</span>
          </button>
        ))}
      </div>
    </details>
  );
}
