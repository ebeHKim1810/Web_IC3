import type { Metadata, Viewport } from "next";
import { TiengBam } from "@/components/am-thanh";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Đảo Tin học", template: "%s – Đảo Tin học" },
  description: "Ôn tập Tin học cho học sinh lớp 5 cùng Bíp và các bạn.",
  robots: { index: false, follow: false },
  icons: { icon: "/nhan-vat/bip-tinh.svg" },
};
export const viewport: Viewport = { themeColor: "#f9a8c4" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className="font-sans antialiased"><TiengBam />{children}</body>
    </html>
  );
}
