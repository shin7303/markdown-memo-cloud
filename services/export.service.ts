import JSZip from "jszip";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db/client";
import { notes } from "@/db/schema";
import { markdownExport, sanitizeFilename } from "@/lib/utils/export";
import { getNote } from "./notes.service";

export async function exportOne(userId: string, id: string) {
  const note = await getNote(userId, id);
  if (note.deletedAt) throw new Error("Not found");
  return { filename: sanitizeFilename(note.title, note.id), content: markdownExport(note) };
}
export async function exportAll(userId: string) {
  const source = await db
    .select({ id: notes.id })
    .from(notes)
    .where(and(eq(notes.userId, userId), isNull(notes.deletedAt)));
  const zip = new JSZip();
  const manifest: {
    formatVersion: string;
    exportedAt: string;
    appName: string;
    noteCount: number;
    files: { filename: string; noteId: string }[];
  } = {
    formatVersion: "1.0",
    exportedAt: new Date().toISOString(),
    appName: "Markdown Memo Cloud",
    noteCount: source.length,
    files: [],
  };
  for (const item of source) {
    const note = await getNote(userId, item.id);
    const filename = `notes/${sanitizeFilename(note.title, note.id)}`;
    zip.file(filename, markdownExport(note));
    manifest.files.push({ filename, noteId: note.id });
  }
  zip.file("manifest.json", JSON.stringify(manifest, null, 2));
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}
