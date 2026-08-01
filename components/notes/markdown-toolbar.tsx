"use client";

const tools = [
  ["見出し", "## 見出し"],
  ["太字", "**太字**"],
  ["斜体", "*斜体*"],
  ["取り消し", "~~取り消し~~"],
  ["箇条書き", "- 項目"],
  ["番号付き", "1. 項目"],
  ["タスク", "- [ ] タスク"],
  ["引用", "> 引用"],
  ["コード", "`コード`"],
  ["コードブロック", "```\nコード\n```"],
  ["リンク", "[リンク](https://example.com)"],
] as const;
export function MarkdownToolbar({ onInsert }: { onInsert: (value: string) => void }) {
  return (
    <div
      aria-label="Markdownツールバー"
      className="flex gap-1 overflow-x-auto border-b border-[var(--border)] p-2"
    >
      {tools.map(([label, value]) => (
        <button
          key={label}
          onClick={() => onInsert(value)}
          className="min-h-11 shrink-0 rounded border border-[var(--border)] px-3 text-sm"
        >
          {label}
        </button>
      ))}
    </div>
  );
}
