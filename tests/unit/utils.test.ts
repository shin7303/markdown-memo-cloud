import { describe, expect, it } from "vitest";
import { encodeCursor, decodeCursor } from "@/lib/utils/cursor";
import { sanitizeFilename } from "@/lib/utils/export";
import { safeNextUrl } from "@/lib/utils/next-url";
import { normalizeTagName } from "@/lib/utils/tags";
import { listNotesSchema, tagSchema, updateNoteSchema } from "@/lib/validators/notes";

describe("utility functions", () => {
  it("normalizes tags with NFKC, whitespace, and Latin lowercase", () =>
    expect(normalizeTagName(" Ｐｙｔｈｏｎ  メモ ")).toBe("python メモ"));
  it("sanitizes export filenames", () => {
    const value = sanitizeFilename("bad:/name*?", "12345678-aaaa-bbbb-cccc-dddddddddddd");
    expect(value).toBe("bad__name__-12345678.md");
    expect(value.length).toBeLessThanOrEqual(100);
  });
  it("round trips cursors and rejects invalid ones", () => {
    const cursor = encodeCursor({ value: "2026-01-01", id: "x" });
    expect(decodeCursor(cursor)).toEqual({ value: "2026-01-01", id: "x" });
    const pinnedCursor = encodeCursor({ value: "2026-01-01", id: "x", pinned: false });
    expect(decodeCursor(pinnedCursor)).toEqual({
      value: "2026-01-01",
      id: "x",
      pinned: false,
    });
    const longTitleCursor = encodeCursor({ value: "あ".repeat(200), id: crypto.randomUUID() });
    expect(listNotesSchema.safeParse({ cursor: longTitleCursor }).success).toBe(true);
    expect(decodeCursor(longTitleCursor)?.value).toHaveLength(200);
    expect(decodeCursor("bad")).toBeNull();
  });
  it("only permits safe internal next paths", () => {
    expect(safeNextUrl("/notes?a=1")).toBe("/notes?a=1");
    expect(safeNextUrl("//evil.example")).toBe("/notes");
    expect(safeNextUrl("https://evil.example")).toBe("/notes");
  });
  it("validates strict note and tag payloads", () => {
    expect(tagSchema.safeParse({ name: "仕事" }).success).toBe(true);
    expect(tagSchema.safeParse({ name: "x", ignored: true }).success).toBe(false);
    expect(updateNoteSchema.safeParse({ contentMd: "x" }).success).toBe(false);
    expect(updateNoteSchema.safeParse({ contentMd: "x", expectedVersion: 1 }).success).toBe(true);
  });
});
