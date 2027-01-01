"use client";

import {
  DndContext, MouseSensor, pointerWithin, rectIntersection, TouchSensor, useDraggable, useDroppable, useSensor, useSensors,
  type CollisionDetection, type DragEndEvent,
} from "@dnd-kit/core";
import { useId, useState } from "react";
import type { Dang, PhuongAn } from "@/lib/noi-dung/schema";
import { phat } from "./am-thanh";
import { Dau } from "./hieu-ung";

type Dat = Record<string, string>;
type Props = {
  dang: Dang; o: PhuongAn[]; the: PhuongAn[]; dat: Dat; khoa: boolean;
  /** Có khi được phép hiện đúng/sai. */
  dapAn?: Dat;
  onDoi: (d: Dat) => void;
};

const KHO = "kho";

/** Thả vào ô nằm dưới đầu ngón tay; thẻ dài chờm sang ô bên cạnh cũng không rơi nhầm. */
const timO: CollisionDetection = (a) => {
  const trung = pointerWithin(a);
  return trung.length ? trung : rectIntersection(a);
};

function TheKeo({ t, chon, khoa, kq, onCham }: { t: PhuongAn; chon: boolean; khoa: boolean; kq?: boolean; onCham: () => void }) {
  const { setNodeRef, listeners, transform, isDragging } = useDraggable({ id: t.id, disabled: khoa });
  return (
    <button
      ref={setNodeRef} type="button" {...listeners} disabled={khoa} aria-pressed={chon} data-am="rieng" data-the={t.chu}
      onClick={(e) => { e.stopPropagation(); onCham(); }}
      style={transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0) rotate(2deg)`, zIndex: 40 } : undefined}
      className={`relative select-none inline-flex items-center gap-2 min-h-12 rounded-2xl border-3 px-3.5 py-2 text-left font-extrabold leading-snug [touch-action:manipulation] ${
        kq === undefined ? (chon ? "border-tim-dam bg-tim ring-4 ring-tim/60" : "border-muc bg-kem") : kq ? "border-mint-dam bg-mint-nhat" : "border-hong-dam bg-hong-nhat"
      } ${isDragging ? "shadow-2xl cursor-grabbing" : khoa ? "" : "cursor-grab"}`}
    >
      {kq === undefined ? null : <Dau dung={kq} className="size-5" />}{t.chu}
      {kq === undefined ? null : <span className="sr-only">{kq ? "(đúng)" : "(sai)"}</span>}
    </button>
  );
}

function VungTha({ id, sang, className, onCham, children }: { id: string; sang: boolean; className: string; onCham: () => void; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div ref={setNodeRef} data-o={id} onClick={onCham} className={`${className} rounded-2xl border-3 border-dashed transition-colors ${isOver ? "border-tim-dam bg-tim" : sang ? "border-tim-dam bg-tim-nhat cursor-pointer" : "border-tim bg-white"}`}>
      {children}
    </div>
  );
}

/** Dùng chung cho phân loại, nối cặp và sắp xếp: kéo bằng chuột/ngón tay, hoặc chạm thẻ rồi chạm ô, hoặc bàn phím. */
export function KeoTha({ dang, o, the, dat, khoa, dapAn, onDoi }: Props) {
  const [chon, setChon] = useState<string | null>(null);
  const [bao, setBao] = useState("");
  const id = useId();
  const cam = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // Giữ 130ms mới kéo, để vuốt cuộn trang vẫn dùng được.
    useSensor(TouchSensor, { activationConstraint: { delay: 130, tolerance: 8 } }),
  );
  const motThe = dang !== "phan-loai";
  const ten = (ds: PhuongAn[], x: string) => ds.find((p) => p.id === x)?.chu ?? "";

  const datVao = (theId: string, oId: string) => {
    if (khoa) return;
    const moi = { ...dat };
    const cu = moi[theId];
    delete moi[theId];
    if (oId !== KHO) {
      if (motThe) {
        // Ô đã có thẻ thì đổi chỗ hai thẻ cho nhau.
        const dang_o = Object.keys(moi).find((k) => moi[k] === oId);
        if (dang_o) { if (cu) moi[dang_o] = cu; else delete moi[dang_o]; }
      }
      moi[theId] = oId;
    }
    setChon(null);
    setBao(oId === KHO ? `Đã lấy ${ten(the, theId)} ra` : `Đã đặt ${ten(the, theId)} vào ${ten(o, oId)}`);
    phat("dat");
    onDoi(moi);
  };
  const chamThe = (t: string) => {
    if (chon && chon !== t && motThe && dat[t]) return datVao(chon, dat[t]!);
    phat("bam");
    setChon(chon === t ? null : t);
  };
  const chamO = (oId: string) => { if (chon) datVao(chon, oId); };

  const veThe = (t: PhuongAn) => (
    <TheKeo key={t.id} t={t} chon={chon === t.id} khoa={khoa} kq={dapAn ? dapAn[t.id] === dat[t.id] : undefined} onCham={() => chamThe(t.id)} />
  );
  const nutDat = (oId: string, chu: string) => chon && dat[chon] !== oId ? (
    <button type="button" data-am="rieng" onClick={(e) => { e.stopPropagation(); datVao(chon, oId); }} className="min-h-12 rounded-xl px-3 font-extrabold text-tim-dam underline decoration-2 underline-offset-4">
      {chu}<span className="sr-only"> {oId === KHO ? "" : ten(o, oId)}</span>
    </button>
  ) : null;
  const trongO = (x: PhuongAn) => the.filter((t) => dat[t.id] === x.id);
  const kho = the.filter((t) => !dat[t.id]);

  return (
    <DndContext id={id} sensors={cam} collisionDetection={timO} accessibility={{ screenReaderInstructions: { draggable: "" }, announcements: { onDragStart: () => "", onDragOver: () => "", onDragEnd: () => "", onDragCancel: () => "" } }}
      onDragStart={() => setChon(null)}
      onDragEnd={(e: DragEndEvent) => { if (e.over) datVao(String(e.active.id), String(e.over.id)); }}>
      {khoa ? null : (
        <>
          <p className="mb-2 text-nhat text-[.9rem]">Kéo thẻ vào ô. Hoặc chạm thẻ rồi chạm ô.</p>
          <VungTha id={KHO} sang={!!chon && !!dat[chon]} onCham={() => chamO(KHO)} className="p-3 mb-4 min-h-[4.6rem] flex flex-wrap gap-2.5 items-center">
            {kho.map(veThe)}
            {kho.length || chon ? null : <span className="text-nhat">Em đã đặt hết thẻ rồi!</span>}
            {chon && dat[chon] ? nutDat(KHO, "Lấy ra") : null}
          </VungTha>
        </>
      )}
      {dang === "phan-loai" ? (
        <div className={`grid gap-3 ${o.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
          {o.map((x, i) => (
            <div key={x.id} className="flex flex-col">
              <h3 className={`rounded-t-2xl px-4 py-2 text-center ${["bg-tim", "bg-vang", "bg-mint"][i]}`}>{x.chu}</h3>
              <VungTha id={x.id} sang={!!chon} onCham={() => chamO(x.id)} className="!rounded-t-none p-3 min-h-28 flex-1 flex flex-wrap content-start gap-2">
                {trongO(x).map(veThe)}{nutDat(x.id, "Đặt vào đây")}
              </VungTha>
            </div>
          ))}
        </div>
      ) : (
        <ol className="grid gap-2.5">
          {o.map((x) => (
            <li key={x.id} className={`grid items-stretch gap-2 ${dang === "sap-xep" ? "grid-cols-[3rem_1fr]" : "grid-cols-[2fr_3fr]"}`}>
              <span className={`flex items-center rounded-2xl border-3 border-muc px-3 py-1.5 font-black leading-snug ${dang === "sap-xep" ? "justify-center bg-vang text-xl" : "bg-mint"}`}>{x.chu}</span>
              <VungTha id={x.id} sang={!!chon} onCham={() => chamO(x.id)} className="p-1.5 min-h-[3.9rem] flex items-center gap-2 flex-wrap">
                {trongO(x).map(veThe)}{nutDat(x.id, trongO(x).length ? "Đổi" : "Đặt vào đây")}
              </VungTha>
            </li>
          ))}
        </ol>
      )}
      <p className="sr-only" aria-live="polite">{bao}</p>
    </DndContext>
  );
}
