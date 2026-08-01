import JSZip from "jszip";
import { and, eq, inArray, isNull } from "drizzle-orm";
import { db } from "@/db/client";
import { noteTags, notes, tags } from "@/db/schema";
import { errors } from "@/lib/api/errors";
import { markdownExport, sanitizeFilename } from "@/lib/utils/export";
import { getNote } from "./notes.service";

export async function exportOne(userId: string, id: string) {
  const note = await getNote(userId, id);
  if (note.deletedAt) throw errors.notFound();
  return { filename: sanitizeFilename(note.title, note.id), content: markdownExport(note) };
}
export async function exportAll(userId: string) {
  const source = await db
    .select()
    .from(notes)
    .where(and(eq(notes.userId, userId), isNull(notes.deletedAt)));
  const relations = source.length
    ? await db
        .select({ noteId: noteTags.noteId, id: tags.id, name: tags.name })
        .from(noteTags)
        .innerJoin(tags, eq(noteTags.tagId, tags.id))
        .where(
          inArray(
            noteTags.noteId,
            source.map((note) => note.id),
          ),
        )
    : [];
  const tagMap = new Map<string, { id: string; name: string }[]>();
  for (const relation of relations)
    tagMap.set(relation.noteId, [
      ...(tagMap.get(relation.noteId) ?? []),
      { id: relation.id, name: relation.name },
    ]);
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
  for (const note of source) {
    const filename = `notes/${sanitizeFilename(note.title, note.id)}`;
    zip.file(filename, markdownExport({ ...note, tags: tagMap.get(note.id) ?? [] }));
    manifest.files.push({ filename, noteId: note.id });
  }
  zip.file("manifest.json", JSON.stringify(manifest, null, 2));
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}
