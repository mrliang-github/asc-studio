// 根布局 — 最小化，只负责 HTML 骨架
// 实际的 Provider 和导航在 [locale]/layout.tsx 中
// 这样做是因为根布局不知道 locale，而 [locale] 布局才知道
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// 加载 Geist 字体（Vercel 的官方字体，现代无衬线体）
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    template: '%s | ASC Studio',
    default: 'ASC Studio — App Store Connect Manager',
  },
  description: 'A visual management tool for App Store Connect',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
