import type { Metadata } from "next";
import localFont from "next/font/local";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const paperlogy = localFont({
  src: [
    { path: "../public/fonts/Paperlogy-4Regular.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/Paperlogy-5Medium.woff2", weight: "500", style: "normal" },
    { path: "../public/fonts/Paperlogy-6SemiBold.woff2", weight: "600", style: "normal" },
    { path: "../public/fonts/Paperlogy-7Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-paperlogy",
  display: "swap",
});

export const metadata: Metadata = {
  title: "모임 출석",
  description: "정기 모임 셀프 출석·완주 판정",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${paperlogy.variable} h-full font-sans antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
