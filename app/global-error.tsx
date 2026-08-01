"use client";

import Link from "next/link";
export default function GlobalError() {
  return (
    <html lang="ja">
      <body>
        <main style={{ padding: 24 }}>
          <h1>予期しないエラーが発生しました</h1>
          <Link href="/">トップページへ戻る</Link>
        </main>
      </body>
    </html>
  );
}
