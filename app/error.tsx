"use client";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="grid min-h-screen place-items-center p-6">
      <section className="max-w-md text-center">
        <h1 className="text-2xl font-bold">表示に失敗しました</h1>
        <p className="mt-3 text-[var(--muted)]">時間をおいて再試行してください。</p>
        <button onClick={reset} className="mt-5 min-h-11 rounded bg-indigo-600 px-4 text-white">
          再試行
        </button>
      </section>
    </main>
  );
}
