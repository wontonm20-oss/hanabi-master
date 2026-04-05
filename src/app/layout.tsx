import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "花火職人への道 | Hanabi Master",
  description: "日本の夏祭りをモチーフにした花火シミュレーター×ゲーミフィケーション。タップ・長押し・スワイプで10種の和花火を打ち上げよう。",
  keywords: "花火, hanabi, fireworks, game, 和火, Japanese festival",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#0a0015",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="h-full">
      <body className="h-full bg-[#0a0015] overflow-hidden">{children}</body>
    </html>
  );
}
