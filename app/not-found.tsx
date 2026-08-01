import Link from "next/link";
export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center p-6">
      <section className="text-center">
        <h1 className="text-3xl font-bold">ページが見つかりません</h1>
        <p className="mt-3 text-[var(--muted)]">メモが存在しないか、アクセス権がありません。</p>
        <Link
          href="/notes"
          className="mt-5 inline-block rounded bg-indigo-600 px-4 py-3 text-white"
        >
          メモ一覧へ
        </Link>
      </section>
    </main>
  );
}
