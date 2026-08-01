import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/common/providers";

export const metadata: Metadata = {
  title: "Markdown Memo Cloud",
  description: "Markdownで書いて、どの端末からでも読める、シンプルなクラウドメモ。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
