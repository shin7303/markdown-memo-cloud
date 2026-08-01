"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { Archive, ArrowLeft, Copy, FileDown, Pin, Plus, Save, Trash2, X } from "lucide-react";
import Link from "next/link";
import { MarkdownPreview } from "@/components/markdown/markdown-preview";
import { MarkdownToolbar } from "@/components/notes/markdown-toolbar";
import { clearDraft, readDraft, useLocalDraft } from "@/hooks/use-local-draft";
import { useAutosave } from "@/hooks/use-autosave";

const CodeEditor = dynamic(() => import("./code-editor").then((module) => module.CodeEditor), {
  ssr: false,
  loading: () => <div className="min-h-80 p-4">エディタを読み込み中…</div>,
});
type Note = {
  id: string;
  title: string;
  contentMd: string;
  version: number;
  updatedAt: Date | string;
  isPinned: boolean;
  isArchived: boolean;
  tags: { id: string; name: string }[];
};
type AvailableTag = { id: string; name: string; noteCount: number };
const stateLabel = {
  saved: "保存済み",
  dirty: "未保存",
  saving: "保存中…",
  error: "保存に失敗しました",
  conflict: "競合があります",
  offline: "オフライン",
};
export function NoteWorkspace({
  note,
  availableTags,
  userId,
}: {
  note: Note;
  availableTags: AvailableTag[];
  userId: string;
}) {
  const [title, setTitle] = useState(note.title);
  const [contentMd, setContentMd] = useState(note.contentMd);
  const [version, setVersion] = useState(note.version);
  const [mode, setMode] = useState<"editor" | "preview">("editor");
  const [recovery, setRecovery] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [draftMessage, setDraftMessage] = useState("");
  const [tagOptions, setTagOptions] = useState(availableTags);
  const [selectedTagIds, setSelectedTagIds] = useState(note.tags.map((tag) => tag.id));
  const [newTagName, setNewTagName] = useState("");
  const onSaved = useCallback(
    (nextVersion: number) => {
      setVersion(nextVersion);
      clearDraft(userId, note.id);
    },
    [userId, note.id],
  );
  const onConflict = useCallback(() => setConflict(true), []);
  const onDraftError = useCallback(
    () => setDraftMessage("端末内の下書きを保存できませんでした"),
    [],
  );
  const { state: saveState, save } = useAutosave({
    noteId: note.id,
    title,
    contentMd,
    version,
    onSaved,
    onConflict,
  });
  const dirty = saveState.status !== "saved";
  useLocalDraft(userId, note.id, { title, contentMd, baseVersion: version }, dirty, onDraftError);
  useEffect(() => {
    const draft = readDraft(userId, note.id);
    if (
      !draft ||
      (draft.title === note.title && draft.contentMd === note.contentMd) ||
      (draft.baseVersion === note.version && new Date(draft.savedAt) <= new Date(note.updatedAt))
    )
      return;
    const timer = window.setTimeout(() => setRecovery(true), 0);
    return () => window.clearTimeout(timer);
  }, [userId, note.id, note.title, note.contentMd, note.version, note.updatedAt]);
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void save();
      }
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === "v") {
        event.preventDefault();
        setMode((current) => (current === "editor" ? "preview" : "editor"));
      }
    };
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [save]);
  async function patch(values: Record<string, unknown>) {
    const response = await fetch(`/api/notes/${note.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!response.ok) {
      setDraftMessage("操作に失敗しました。再試行してください。");
      return null;
    }
    return response.json();
  }
  async function togglePin() {
    const result = await patch({ isPinned: !note.isPinned });
    if (result) location.reload();
  }
  async function toggleArchive() {
    const result = await patch({ isArchived: !note.isArchived });
    if (result) location.assign(note.isArchived ? "/notes" : "/archive");
  }
  async function trash() {
    if (!confirm("このメモをゴミ箱へ移動しますか？")) return;
    const response = await fetch(`/api/notes/${note.id}`, { method: "DELETE" });
    if (response.ok) location.assign("/trash");
  }
  async function duplicate() {
    const response = await fetch(`/api/notes/${note.id}/duplicate`, { method: "POST" });
    if (response.ok) location.assign(`/notes/${(await response.json()).data.id}`);
  }
  async function exportNote() {
    const response = await fetch(`/api/notes/${note.id}/export`);
    if (!response.ok) return;
    const url = URL.createObjectURL(await response.blob());
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "memo.md";
    anchor.click();
    URL.revokeObjectURL(url);
  }
  async function toggleTag(tagId: string) {
    const wasSelected = selectedTagIds.includes(tagId);
    const next = wasSelected
      ? selectedTagIds.filter((id) => id !== tagId)
      : [...selectedTagIds, tagId];
    if (next.length > 10) {
      setDraftMessage("1つのメモに付けられるタグは10件までです。");
      return;
    }
    if (await patch({ tagIds: next })) {
      setSelectedTagIds(next);
      setTagOptions((current) =>
        current.map((tag) =>
          tag.id === tagId
            ? { ...tag, noteCount: Math.max(0, tag.noteCount + (wasSelected ? -1 : 1)) }
            : tag,
        ),
      );
    }
  }
  async function createTag(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newTagName.trim();
    if (!name) return;
    const response = await fetch("/api/tags", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name }),
    });
    if (!response.ok) {
      setDraftMessage("タグを作成できませんでした。重複や上限を確認してください。");
      return;
    }
    const { data } = await response.json();
    setTagOptions((current) => [...current, { ...data, noteCount: 0 }]);
    setNewTagName("");
    await toggleTag(data.id);
  }
  async function deleteTag(tag: AvailableTag) {
    if (!confirm(`「${tag.name}」を削除しますか？ ${tag.noteCount}件のメモから解除されます。`))
      return;
    const response = await fetch(`/api/tags/${tag.id}`, { method: "DELETE" });
    if (!response.ok) return;
    setTagOptions((current) => current.filter((item) => item.id !== tag.id));
    setSelectedTagIds((current) => current.filter((id) => id !== tag.id));
  }
  async function saveConflictCopy() {
    const created = await fetch("/api/notes", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: `${title.slice(0, 190)}（競合コピー）` }),
    });
    if (!created.ok) return;
    const { data } = await created.json();
    await fetch(`/api/notes/${data.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: `${title.slice(0, 190)}（競合コピー）`,
        contentMd,
        expectedVersion: data.version,
      }),
    });
    location.reload();
  }
  function insertMarkdown(value: string) {
    setContentMd(
      (current) => `${current}${current && !current.endsWith("\n") ? "\n\n" : ""}${value}`,
    );
  }
  return (
    <section className="min-h-screen">
      <header className="sticky top-0 z-10 flex min-h-14 items-center gap-2 border-b border-[var(--border)] bg-[var(--surface)] p-2">
        <Link
          href="/notes"
          aria-label="メモ一覧へ戻る"
          className="flex min-h-11 min-w-11 items-center justify-center"
        >
          <ArrowLeft size={20} />
        </Link>
        <input
          aria-label="メモのタイトル"
          value={title}
          onChange={(event) => setTitle(event.target.value.slice(0, 200))}
          className="min-h-11 min-w-0 flex-1 bg-transparent px-2 text-lg font-semibold"
        />
        <span aria-live="polite" className="hidden text-sm text-[var(--muted)] sm:block">
          {stateLabel[saveState.status]}
        </span>
        <button
          onClick={() => void save()}
          className="flex min-h-11 items-center gap-2 rounded border border-[var(--border)] px-3"
        >
          <Save size={17} />
          <span className="hidden sm:inline">保存</span>
        </button>
      </header>
      <div className="flex flex-wrap gap-2 border-b border-[var(--border)] p-2">
        <button
          onClick={() => void togglePin()}
          disabled={note.isArchived}
          className="min-h-11 rounded px-3"
        >
          <Pin size={17} className="inline" /> {note.isPinned ? "ピン解除" : "ピン留め"}
        </button>
        <button onClick={() => void toggleArchive()} className="min-h-11 rounded px-3">
          <Archive size={17} className="inline" />{" "}
          {note.isArchived ? "アーカイブを戻す" : "アーカイブ"}
        </button>
        <button onClick={() => void duplicate()} className="min-h-11 rounded px-3">
          <Copy size={17} className="inline" /> 複製
        </button>
        <button onClick={() => void exportNote()} className="min-h-11 rounded px-3">
          <FileDown size={17} className="inline" /> 出力
        </button>
        <button onClick={() => void trash()} className="min-h-11 rounded px-3 text-red-700">
          <Trash2 size={17} className="inline" /> ゴミ箱へ
        </button>
      </div>
      <details className="border-b border-[var(--border)] p-3">
        <summary className="min-h-11 cursor-pointer py-2 font-medium">
          タグ（{selectedTagIds.length}/10）
        </summary>
        <div className="mt-2 flex flex-wrap gap-2">
          {tagOptions.map((tag) => {
            const selected = selectedTagIds.includes(tag.id);
            return (
              <span
                key={tag.id}
                className="inline-flex overflow-hidden rounded border border-[var(--border)]"
              >
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => void toggleTag(tag.id)}
                  className={`min-h-11 px-3 ${selected ? "bg-indigo-600 text-white" : ""}`}
                >
                  {tag.name}
                </button>
                <button
                  type="button"
                  aria-label={`${tag.name}タグを削除`}
                  onClick={() => void deleteTag(tag)}
                  className="min-h-11 border-l border-[var(--border)] px-2 text-red-700"
                >
                  <X size={15} />
                </button>
              </span>
            );
          })}
        </div>
        <form onSubmit={(event) => void createTag(event)} className="mt-3 flex max-w-md gap-2">
          <label className="flex-1">
            <span className="sr-only">新しいタグ名</span>
            <input
              value={newTagName}
              onChange={(event) => setNewTagName(event.target.value.slice(0, 30))}
              maxLength={30}
              placeholder="新しいタグ"
              className="min-h-11 w-full rounded border border-[var(--border)] bg-transparent px-3"
            />
          </label>
          <button className="min-h-11 rounded bg-indigo-600 px-3 text-white">
            <Plus size={16} className="inline" /> 作成
          </button>
        </form>
      </details>
      <div className="flex gap-2 border-b border-[var(--border)] p-2 lg:hidden">
        <button
          className={`min-h-11 rounded px-3 ${mode === "editor" ? "bg-indigo-600 text-white" : ""}`}
          onClick={() => setMode("editor")}
        >
          編集
        </button>
        <button
          className={`min-h-11 rounded px-3 ${mode === "preview" ? "bg-indigo-600 text-white" : ""}`}
          onClick={() => setMode("preview")}
        >
          プレビュー
        </button>
        <span aria-live="polite" className="ml-auto self-center text-sm">
          {stateLabel[saveState.status]}
        </span>
      </div>
      {mode === "editor" && <MarkdownToolbar onInsert={insertMarkdown} />}
      <div className="lg:grid lg:min-h-[calc(100vh-112px)] lg:grid-cols-2">
        <div className={mode === "preview" ? "hidden lg:block" : "min-h-[calc(100vh-180px)]"}>
          <CodeEditor value={contentMd} onChange={setContentMd} />
        </div>
        <div
          className={
            mode === "editor"
              ? "hidden border-l border-[var(--border)] lg:block"
              : "border-l border-[var(--border)]"
          }
        >
          <MarkdownPreview content={contentMd} />
        </div>
      </div>
      {draftMessage && (
        <p
          role="status"
          className="fixed bottom-20 left-4 rounded bg-zinc-900 px-4 py-3 text-white"
        >
          {draftMessage}
        </p>
      )}
      {recovery && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-30 grid place-items-center bg-black/40 p-4"
        >
          <div className="max-w-md rounded bg-[var(--surface)] p-5 shadow-xl">
            <h2 className="font-bold">端末内の下書きがあります</h2>
            <p className="mt-2">未保存の内容を復元しますか？</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                onClick={() => {
                  const draft = readDraft(userId, note.id);
                  if (draft) {
                    setTitle(draft.title);
                    setContentMd(draft.contentMd);
                    setVersion(draft.baseVersion);
                  }
                  setRecovery(false);
                }}
                className="min-h-11 rounded bg-indigo-600 px-3 text-white"
              >
                下書きを復元
              </button>
              <button
                onClick={() => {
                  clearDraft(userId, note.id);
                  setRecovery(false);
                }}
                className="min-h-11 rounded border px-3"
              >
                サーバー版を使用
              </button>
              <button
                onClick={() => {
                  const draft = readDraft(userId, note.id);
                  if (draft) void navigator.clipboard.writeText(draft.contentMd);
                }}
                className="min-h-11 rounded border px-3"
              >
                下書きをコピー
              </button>
            </div>
          </div>
        </div>
      )}
      {conflict && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-30 grid place-items-center bg-black/40 p-4"
        >
          <div className="max-w-md rounded bg-[var(--surface)] p-5 shadow-xl">
            <h2 className="font-bold">競合があります</h2>
            <p className="mt-2">別の端末で更新されています。自動上書きは行いません。</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                onClick={() => location.reload()}
                className="min-h-11 rounded bg-indigo-600 px-3 text-white"
              >
                サーバー版を読み込む
              </button>
              <button
                onClick={() => void saveConflictCopy()}
                className="min-h-11 rounded border px-3"
              >
                ローカル内容を別メモに保存
              </button>
              <button
                onClick={() => void navigator.clipboard.writeText(contentMd)}
                className="min-h-11 rounded border px-3"
              >
                比較用にコピー
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
