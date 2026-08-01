import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-5 py-12">
      <header className="flex items-center justify-between">
        <strong>Markdown Memo Cloud</strong>
        <nav className="flex gap-3">
          <Link className="rounded px-4 py-3" href="/sign-in">
            ログイン
          </Link>
          <Link className="rounded bg-indigo-600 px-4 py-3 text-white" href="/sign-up">
            無料で始める
          </Link>
        </nav>
      </header>
      <section className="grid gap-12 py-20 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="text-indigo-600">シンプルなクラウドメモ</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-6xl">
            Markdownで書いて、どの端末からでも読める。
          </h1>
          <p className="mt-6 text-lg text-zinc-600 dark:text-zinc-300">
            安全な個人用Markdownメモ。自動保存、検索、タグ、端末をまたぐ競合検出まで、書くことに集中できる仕組みを用意しました。
          </p>
          <Link
            className="mt-8 inline-block rounded bg-indigo-600 px-5 py-3 font-semibold text-white"
            href="/sign-up"
          >
            無料で始める
          </Link>
        </div>
        <div
          aria-label="アプリ画面のプレビュー"
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-lg"
          role="img"
        >
          <div className="mb-3 h-5 w-24 rounded bg-indigo-200" />
          <div className="grid h-72 grid-cols-3 gap-3">
            <div className="rounded bg-zinc-100 dark:bg-zinc-800" />
            <div className="rounded bg-zinc-100 p-3 dark:bg-zinc-800">
              <div className="h-4 rounded bg-zinc-300" />
              <div className="mt-3 h-3 rounded bg-zinc-200" />
            </div>
            <div className="rounded bg-zinc-100 p-3 dark:bg-zinc-800">
              <div className="h-4 w-2/3 rounded bg-zinc-300" />
              <div className="mt-4 h-3 rounded bg-zinc-200" />
              <div className="mt-2 h-3 rounded bg-zinc-200" />
            </div>
          </div>
        </div>
      </section>
      <section className="grid gap-5 sm:grid-cols-3">
        <article>
          <h2 className="font-semibold">Markdown</h2>
          <p className="text-[var(--muted)]">GFM対応の編集と安全なプレビュー。</p>
        </article>
        <article>
          <h2 className="font-semibold">端末同期</h2>
          <p className="text-[var(--muted)]">自動保存と競合検出でデータを守ります。</p>
        </article>
        <article>
          <h2 className="font-semibold">検索と整理</h2>
          <p className="text-[var(--muted)]">タグ、ピン、アーカイブで必要なメモへ。</p>
        </article>
      </section>
      <footer className="mt-16 border-t border-[var(--border)] pt-6 text-sm text-[var(--muted)]">
        Next.js · TypeScript · PostgreSQL
      </footer>
    </main>
  );
}
