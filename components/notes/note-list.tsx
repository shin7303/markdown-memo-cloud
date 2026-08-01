"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Plus, Pin } from "lucide-react";

type Item = {
  id: string;
  title: string;
  excerpt: string;
  updatedAt: Date | string;
  isPinned: boolean;
  tags: { id: string; name: string }[];
};
export function NoteList({
  items,
  title,
  emptyText,
  allowCreate = true,
}: {
  items: Item[];
  title: string;
  emptyText: string;
  allowCreate?: boolean;
}) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(
    () =>
      items.filter((item) =>
        `${item.title} ${item.excerpt} ${item.tags.map((tag) => tag.name).join(" ")}`
          .toLocaleLowerCase()
          .includes(query.toLocaleLowerCase()),
      ),
    [items, query],
  );
  async function create() {
    const response = await fetch("/api/notes", {
      method: "POST",
      headers: { "content-type": "application/json" },
    });
    if (response.ok) location.assign(`/notes/${(await response.json()).data.id}`);
  }
  return (
    <section className="mx-auto max-w-5xl p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{title}</h1>
        {allowCreate && (
          <button
            onClick={create}
            className="flex min-h-11 items-center gap-2 rounded bg-indigo-600 px-4 text-white"
          >
            <Plus size={18} />
            新規メモ
          </button>
        )}
      </div>
      <label className="mt-5 block">
        <span className="sr-only">メモを検索</span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="検索"
          className="min-h-11 w-full rounded border border-[var(--border)] bg-transparent px-3"
        />
      </label>
      <div className="mt-4 space-y-2">
        {filtered.map((item) => (
          <Link
            key={item.id}
            href={`/notes/${item.id}`}
            className="block rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 hover:border-indigo-400"
          >
            <div className="flex items-center gap-2">
              <h2 className="font-semibold">{item.title}</h2>
              {item.isPinned && <Pin size={15} aria-label="ピン留め" />}
            </div>
            <p className="mt-1 line-clamp-2 text-sm text-[var(--muted)]">
              {item.excerpt || "本文はありません"}
            </p>
            <div className="mt-3 flex flex-wrap gap-1">
              {item.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag.id}
                  className="rounded bg-zinc-100 px-2 py-1 text-xs dark:bg-zinc-800"
                >
                  {tag.name}
                </span>
              ))}
              {item.tags.length > 3 && <span className="text-xs">+{item.tags.length - 3}</span>}
            </div>
          </Link>
        ))}
      </div>
      {filtered.length === 0 && (
        <div className="mt-8 rounded border border-dashed border-[var(--border)] p-8 text-center">
          <p>{query ? "検索結果がありません。検索条件を解除してください。" : emptyText}</p>
          {allowCreate && !query && (
            <button
              onClick={create}
              className="mt-4 min-h-11 rounded bg-indigo-600 px-4 text-white"
            >
              最初のメモを作成
            </button>
          )}
        </div>
      )}
    </section>
  );
}
