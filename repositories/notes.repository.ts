import {
  and,
  desc,
  eq,
  inArray,
  isNotNull,
  isNull,
  or,
  asc,
  ilike,
  exists,
  gt,
  lt,
  sql,
  type SQL,
} from "drizzle-orm";
import { db } from "@/db/client";
import { noteTags, notes, tags } from "@/db/schema";
import type { Cursor } from "@/lib/utils/cursor";

export type NoteView = "active" | "archived" | "trash";
export type NoteSort = "updated" | "created" | "title";
export type ListNotesOptions = {
  view: NoteView;
  q?: string;
  tagId?: string;
  sort: NoteSort;
  cursor?: Cursor;
  limit: number;
};

export async function findNote(userId: string, id: string) {
  return (
    (
      await db
        .select()
        .from(notes)
        .where(and(eq(notes.id, id), eq(notes.userId, userId)))
        .limit(1)
    )[0] ?? null
  );
}
export async function findNoteTags(noteId: string) {
  return db
    .select({ id: tags.id, name: tags.name })
    .from(noteTags)
    .innerJoin(tags, eq(noteTags.tagId, tags.id))
    .where(eq(noteTags.noteId, noteId));
}

export async function listNotes(userId: string, options: ListNotesOptions) {
  const conditions: SQL<unknown>[] = [eq(notes.userId, userId)];
  if (options.view === "active")
    conditions.push(isNull(notes.deletedAt), eq(notes.isArchived, false));
  if (options.view === "archived")
    conditions.push(isNull(notes.deletedAt), eq(notes.isArchived, true));
  if (options.view === "trash") conditions.push(isNotNull(notes.deletedAt));
  if (options.tagId)
    conditions.push(
      exists(
        db
          .select({ id: noteTags.noteId })
          .from(noteTags)
          .where(and(eq(noteTags.noteId, notes.id), eq(noteTags.tagId, options.tagId))),
      ),
    );
  if (options.q) {
    const query = `%${options.q.replace(/[\\%_]/g, "\\$&")}%`;
    conditions.push(
      or(
        ilike(notes.title, query),
        ilike(notes.contentMd, query),
        exists(
          db
            .select({ id: noteTags.noteId })
            .from(noteTags)
            .innerJoin(tags, eq(noteTags.tagId, tags.id))
            .where(and(eq(noteTags.noteId, notes.id), ilike(tags.name, query))),
        ),
      )!,
    );
  }
  if (options.cursor) {
    const { cursor } = options;
    if (options.sort === "title") {
      conditions.push(
        or(
          gt(notes.title, cursor.value),
          and(eq(notes.title, cursor.value), lt(notes.id, cursor.id)),
        )!,
      );
    } else {
      const date = new Date(cursor.value);
      const dateColumn = options.sort === "created" ? notes.createdAt : notes.updatedAt;
      const afterCursor = or(
        lt(dateColumn, date),
        and(eq(dateColumn, date), lt(notes.id, cursor.id)),
      )!;
      conditions.push(
        options.sort === "updated"
          ? cursor.pinned
            ? or(eq(notes.isPinned, false), and(eq(notes.isPinned, true), afterCursor))!
            : and(eq(notes.isPinned, false), afterCursor)!
          : afterCursor,
      );
    }
  }
  const order =
    options.sort === "title"
      ? [asc(notes.title), desc(notes.id)]
      : options.sort === "created"
        ? [desc(notes.createdAt), desc(notes.id)]
        : [desc(notes.isPinned), desc(notes.updatedAt), desc(notes.id)];
  const rows = await db
    .select()
    .from(notes)
    .where(and(...conditions))
    .orderBy(...order)
    .limit(options.limit + 1);
  const page = rows.slice(0, options.limit);
  const ids = page.map((row) => row.id);
  const relations = ids.length
    ? await db
        .select({ noteId: noteTags.noteId, id: tags.id, name: tags.name })
        .from(noteTags)
        .innerJoin(tags, eq(noteTags.tagId, tags.id))
        .where(inArray(noteTags.noteId, ids))
    : [];
  const tagMap = new Map<string, { id: string; name: string }[]>();
  for (const relation of relations)
    tagMap.set(relation.noteId, [
      ...(tagMap.get(relation.noteId) ?? []),
      { id: relation.id, name: relation.name },
    ]);
  return {
    items: page.map((row) => ({ ...row, tags: tagMap.get(row.id) ?? [] })),
    hasMore: rows.length > options.limit,
  };
}

export async function createNote(userId: string, title = "無題のメモ") {
  return (await db.insert(notes).values({ userId, title }).returning())[0];
}
export async function countNotes(userId: string) {
  const row = (
    await db
      .select({ count: sql<number>`count(*)::int` })
      .from(notes)
      .where(eq(notes.userId, userId))
  )[0];
  return row?.count ?? 0;
}
export async function removeNote(userId: string, id: string) {
  return db
    .delete(notes)
    .where(and(eq(notes.id, id), eq(notes.userId, userId), isNotNull(notes.deletedAt)))
    .returning({ id: notes.id });
}
