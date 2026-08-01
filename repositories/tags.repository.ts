import { and, count, eq, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { noteTags, tags } from "@/db/schema";

export async function findTag(userId: string, id: string) {
  return (
    (
      await db
        .select()
        .from(tags)
        .where(and(eq(tags.id, id), eq(tags.userId, userId)))
        .limit(1)
    )[0] ?? null
  );
}
export async function findTags(userId: string, ids: string[]) {
  return ids.length
    ? db
        .select()
        .from(tags)
        .where(and(eq(tags.userId, userId), inArray(tags.id, ids)))
    : [];
}
export async function listTags(userId: string) {
  return db
    .select({
      id: tags.id,
      name: tags.name,
      normalizedName: tags.normalizedName,
      createdAt: tags.createdAt,
      updatedAt: tags.updatedAt,
      noteCount: count(noteTags.noteId).mapWith(Number),
    })
    .from(tags)
    .leftJoin(noteTags, eq(tags.id, noteTags.tagId))
    .where(eq(tags.userId, userId))
    .groupBy(tags.id)
    .orderBy(tags.name);
}
