import { and, eq, isNotNull, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db/client";
import { noteTags, notes, tags } from "@/db/schema";
import { errors } from "@/lib/api/errors";
import { decodeCursor, encodeCursor } from "@/lib/utils/cursor";
import * as noteRepository from "@/repositories/notes.repository";
import * as tagRepository from "@/repositories/tags.repository";

export async function createNote(userId: string, title?: string) {
  if ((await noteRepository.countNotes(userId)) >= 500)
    throw errors.validation("メモの上限500件に達しました。");
  return noteRepository.createNote(userId, title);
}
export async function getNote(userId: string, id: string) {
  const note = await noteRepository.findNote(userId, id);
  if (!note) throw errors.notFound();
  return { ...note, tags: await noteRepository.findNoteTags(id) };
}
export async function listNotes(
  userId: string,
  options: Omit<noteRepository.ListNotesOptions, "cursor"> & { cursor?: string },
) {
  const decodedCursor = options.cursor ? decodeCursor(options.cursor) : undefined;
  if (options.cursor && !decodedCursor) throw errors.validation("カーソルが不正です。");
  const cursor = decodedCursor ?? undefined;
  if (
    cursor &&
    (!z.uuid().safeParse(cursor.id).success ||
      (options.sort === "updated" && cursor.pinned === undefined) ||
      (options.sort !== "title" && Number.isNaN(Date.parse(cursor.value))))
  )
    throw errors.validation("カーソルが不正です。");
  const result = await noteRepository.listNotes(userId, { ...options, cursor });
  const last = result.items.at(-1);
  return {
    items: result.items.map(({ contentMd, ...note }) => ({
      ...note,
      excerpt: contentMd
        .replace(/[#>*_`~\[\]()!-]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 120),
    })),
    nextCursor:
      result.hasMore && last
        ? encodeCursor({
            value:
              options.sort === "title"
                ? last.title
                : (options.sort === "created" ? last.createdAt : last.updatedAt).toISOString(),
            id: last.id,
            pinned: options.sort === "updated" ? last.isPinned : undefined,
          })
        : null,
  };
}

export async function updateNote(
  userId: string,
  id: string,
  patch: {
    title?: string;
    contentMd?: string;
    isPinned?: boolean;
    isArchived?: boolean;
    tagIds?: string[];
    expectedVersion?: number;
  },
) {
  const existing = await noteRepository.findNote(userId, id);
  if (!existing) throw errors.notFound();
  if (existing.deletedAt) throw errors.notFound();
  if (patch.isPinned !== undefined && existing.isArchived)
    throw errors.validation("アーカイブ中のメモはピン留めできません。");
  const changesContent = patch.title !== undefined || patch.contentMd !== undefined;
  if (changesContent && patch.expectedVersion !== existing.version) throw errors.conflict();
  if (patch.tagIds) {
    const owned = await tagRepository.findTags(userId, patch.tagIds);
    if (owned.length !== patch.tagIds.length) throw errors.notFound();
  }
  return db.transaction(async (tx) => {
    const [updated] = await tx
      .update(notes)
      .set({
        title: patch.title,
        contentMd: patch.contentMd,
        isPinned: patch.isPinned,
        isArchived: patch.isArchived,
        version: changesContent ? sql`${notes.version} + 1` : undefined,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(notes.id, id),
          eq(notes.userId, userId),
          changesContent ? eq(notes.version, patch.expectedVersion!) : undefined,
        ),
      )
      .returning();
    if (!updated) throw errors.conflict();
    if (patch.tagIds) {
      await tx.delete(noteTags).where(eq(noteTags.noteId, id));
      if (patch.tagIds.length)
        await tx.insert(noteTags).values(patch.tagIds.map((tagId) => ({ noteId: id, tagId })));
    }
    return updated;
  });
}

export async function moveToTrash(userId: string, id: string) {
  const [updated] = await db
    .update(notes)
    .set({ deletedAt: new Date(), isPinned: false, updatedAt: new Date() })
    .where(and(eq(notes.id, id), eq(notes.userId, userId), sql`${notes.deletedAt} is null`))
    .returning();
  if (!updated) throw errors.notFound();
}
export async function restoreNote(userId: string, id: string) {
  const [updated] = await db
    .update(notes)
    .set({ deletedAt: null, isArchived: false, updatedAt: new Date() })
    .where(and(eq(notes.id, id), eq(notes.userId, userId), isNotNull(notes.deletedAt)))
    .returning();
  if (!updated) throw errors.notFound();
  return updated;
}
export async function permanentDeleteNote(userId: string, id: string) {
  if (!(await noteRepository.removeNote(userId, id)).length) throw errors.notFound();
}
export async function duplicateNote(userId: string, id: string) {
  const source = await getNote(userId, id);
  if ((await noteRepository.countNotes(userId)) >= 500)
    throw errors.validation("メモの上限500件に達しました。");
  const suffix = " のコピー";
  const title = `${source.title.slice(0, 200 - suffix.length)}${suffix}`;
  return db.transaction(async (tx) => {
    const [copy] = await tx
      .insert(notes)
      .values({ userId, title, contentMd: source.contentMd })
      .returning();
    if (source.tags.length)
      await tx
        .insert(noteTags)
        .values(source.tags.map((tag) => ({ noteId: copy.id, tagId: tag.id })));
    return copy;
  });
}
