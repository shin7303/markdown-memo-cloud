"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Pin, Plus, RotateCcw, Trash2 } from "lucide-react";

type Item = {
  id: string;
  title: string;
  excerpt: string;
  updatedAt: Date | string;
  isPinned: boolean;
  tags: { id: string; name: string }[];
};
type View = "active" | "archived" | "trash";
type Sort = "updated" | "created" | "title";

export function NoteList({
  items,
  nextCursor: initialCursor,
  view,
  title,
  emptyText,
  allowCreate = true,
}: {
  items: Item[];
  nextCursor: string | null;
  view: View;
  title: string;
  emptyText: string;
  allowCreate?: boolean;
}) {
  const searchParams = useSearchParams();
  const requestedSort = searchParams.get("sort");
  const [rows, setRows] = useState(items);
  const [nextCursor, setNextCursor] = useState(initialCursor);
  const [query, setQuery] = useState(searchParams.get("q")?.slice(0, 100) ?? "");
  const [sort, setSort] = useState<Sort>(
    requestedSort === "created" || requestedSort === "title" ? requestedSort : "updated",
  );
  const [tagId, setTagId] = useState(searchParams.get("tagId") ?? "");
  const [tags, setTags] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(false);

  async function fetchPage(cursor?: string) {
    const params = new URLSearchParams({ view, sort, limit: "30" });
    if (query.trim()) params.set("q", query.trim());
    if (tagId) params.set("tagId", tagId);
    if (cursor) params.set("cursor", cursor);
    const response = await fetch(`/api/notes?${params}`);
    if (!response.ok) return null;
    return (await response.json()).data as { items: Item[]; nextCursor: string | null };
  }

  useEffect(() => {
    void fetch("/api/tags")
      .then((response) => (response.ok ? response.json() : null))
      .then((result) => {
        if (result) setTags(result.data);
      });
  }, []);

  useEffect(() => {
    const url = new URL(location.href);
    query.trim() ? url.searchParams.set("q", query.trim()) : url.searchParams.delete("q");
    sort === "updated" ? url.searchParams.delete("sort") : url.searchParams.set("sort", sort);
    tagId ? url.searchParams.set("tagId", tagId) : url.searchParams.delete("tagId");
    history.replaceState(null, "", url);
    const timer = window.setTimeout(async () => {
      setLoading(true);
      const result = await fetchPage();
      if (result) {
        setRows(result.items);
        setNextCursor(result.nextCursor);
      }
      setLoading(false);
    }, 250);
    return () => window.clearTimeout(timer);
    // fetchPage intentionally follows the current query and sort values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, sort, tagId, view]);

  async function create() {
    const response = await fetch("/api/notes", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
    });
    if (response.ok) location.assign(`/notes/${(await response.json()).data.id}`);
  }
  async function loadMore() {
    if (!nextCursor) return;
    setLoading(true);
    const result = await fetchPage(nextCursor);
    if (result) {
      setRows((current) => [...current, ...result.items]);
      setNextCursor(result.nextCursor);
    }
    setLoading(false);
  }
  async function restore(id: string) {
    const response = await fetch(`/api/notes/${id}/restore`, { method: "POST" });
    if (response.ok) setRows((current) => current.filter((item) => item.id !== id));
  }
  async function permanentlyDelete(item: Item) {
    if (!confirm(`「${item.title}」を完全に削除しますか？この操作は元に戻せません。`)) return;
    const response = await fetch(`/api/notes/${item.id}/permanent`, { method: "DELETE" });
    if (response.ok) setRows((current) => current.filter((row) => row.id !== item.id));
  }

  const card = (item: Item) => (
    <>
      <div className="flex items-center gap-2">
        <h2 className="font-semibold">{item.title}</h2>
        {item.isPinned && <Pin size={15} aria-label="ピン留め" />}
      </div>
      <p className="mt-1 line-clamp-2 text-sm text-[var(--muted)]">
        {item.excerpt || "本文はありません"}
      </p>
      <div className="mt-3 flex flex-wrap gap-1">
        {item.tags.slice(0, 3).map((tag) => (
          <span key={tag.id} className="rounded bg-zinc-100 px-2 py-1 text-xs dark:bg-zinc-800">
            {tag.name}
          </span>
        ))}
        {item.tags.length > 3 && <span className="text-xs">+{item.tags.length - 3}</span>}
      </div>
    </>
  );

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
      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <label className="flex-1">
          <span className="sr-only">メモを検索</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value.slice(0, 100))}
            placeholder="検索"
            className="min-h-11 w-full rounded border border-[var(--border)] bg-transparent px-3"
          />
        </label>
        <label>
          <span className="sr-only">並び順</span>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as Sort)}
            className="min-h-11 rounded border border-[var(--border)] bg-[var(--surface)] px-3"
          >
            <option value="updated">更新日時順</option>
            <option value="created">作成日時順</option>
            <option value="title">タイトル順</option>
          </select>
        </label>
        <label>
          <span className="sr-only">タグで絞り込み</span>
          <select
            value={tagId}
            onChange={(event) => setTagId(event.target.value)}
            className="min-h-11 rounded border border-[var(--border)] bg-[var(--surface)] px-3"
          >
            <option value="">すべてのタグ</option>
            {tags.map((tag) => (
              <option key={tag.id} value={tag.id}>
                {tag.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-4 space-y-2" aria-busy={loading}>
        {rows.map((item) =>
          view === "trash" ? (
            <article
              key={item.id}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4"
            >
              {card(item)}
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() => void restore(item.id)}
                  className="min-h-11 rounded border border-[var(--border)] px-3"
                >
                  <RotateCcw size={16} className="inline" /> 復元
                </button>
                <button
                  onClick={() => void permanentlyDelete(item)}
                  className="min-h-11 rounded bg-red-700 px-3 text-white"
                >
                  <Trash2 size={16} className="inline" /> 完全に削除
                </button>
              </div>
            </article>
          ) : (
            <Link
              key={item.id}
              href={`/notes/${item.id}`}
              className="block rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 hover:border-indigo-400"
            >
              {card(item)}
            </Link>
          ),
        )}
      </div>
      {rows.length === 0 && !loading && (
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
      {nextCursor && (
        <button
          disabled={loading}
          onClick={() => void loadMore()}
          className="mt-5 min-h-11 w-full rounded border border-[var(--border)] px-4 disabled:opacity-60"
        >
          {loading ? "読み込み中…" : "さらに読み込む"}
        </button>
      )}
    </section>
  );
}
