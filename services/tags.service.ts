import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { tags } from "@/db/schema";
import { AppError, errors } from "@/lib/api/errors";
import { normalizeTagName } from "@/lib/utils/tags";
import * as tagRepository from "@/repositories/tags.repository";

export async function listTags(userId: string) {
  return tagRepository.listTags(userId);
}
export async function createTag(userId: string, name: string) {
  const normalizedName = normalizeTagName(name);
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(tags)
    .where(eq(tags.userId, userId));
  if (count >= 100) throw errors.validation("タグの上限100件に達しました。");
  try {
    return (
      await db
        .insert(tags)
        .values({ userId, name: name.trim().replace(/\s+/g, " "), normalizedName })
        .returning()
    )[0];
  } catch (error) {
    if ((error as { code?: string }).code === "23505")
      throw new AppError("TAG_CONFLICT", "同じ名前のタグがすでにあります。", 409);
    throw error;
  }
}
export async function renameTag(userId: string, id: string, name: string) {
  const tag = await tagRepository.findTag(userId, id);
  if (!tag) throw errors.notFound();
  try {
    return (
      await db
        .update(tags)
        .set({
          name: name.trim().replace(/\s+/g, " "),
          normalizedName: normalizeTagName(name),
          updatedAt: new Date(),
        })
        .where(and(eq(tags.id, id), eq(tags.userId, userId)))
        .returning()
    )[0];
  } catch (error) {
    if ((error as { code?: string }).code === "23505")
      throw new AppError("TAG_CONFLICT", "同じ名前のタグがすでにあります。", 409);
    throw error;
  }
}
export async function deleteTag(userId: string, id: string) {
  const tag = await tagRepository.findTag(userId, id);
  if (!tag) throw errors.notFound();
  await db.delete(tags).where(and(eq(tags.id, id), eq(tags.userId, userId)));
}
