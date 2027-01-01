import Link from "next/link";
import { NutAmThanh } from "@/components/am-thanh";
import { AnhNhanVat } from "@/components/nhan-vat";

export default function TrangChu() {
  return (
    <main className="min-h-dvh max-w-5xl mx-auto px-4 py-6 flex flex-col">
      <div className="self-end"><NutAmThanh /></div>
      <div className="flex-1 grid place-content-center justify-items-center text-center gap-5">
        <AnhNhanVat id="bip" className="w-48 sm:w-60" />
        <h1 className="text-4xl sm:text-6xl">Đảo Tin học</h1>
        <p className="text-xl max-w-md">Bíp và các bạn đang chờ em khám phá 7 hòn đảo!</p>
        <Link href="/vao-lop" className="nut nut-chinh !text-xl !px-10 !min-h-16">Em vào lớp</Link>
        <div className="flex flex-wrap justify-center gap-1 sm:gap-3 mt-2" aria-hidden>
          {["bo", "soi", "muc", "liu-lo", "mat", "khien", "bong"].map((n) => <img key={n} src={`/nhan-vat/${n}-chao.svg`} alt="" className="w-[4.6rem] sm:w-24" />)}
        </div>
      </div>
      <Link href="/giao-vien" className="self-center min-h-12 px-4 grid place-items-center text-tim-dam underline underline-offset-4">Dành cho thầy cô</Link>
    </main>
  );
}
