import { afterEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { auth } from "@/lib/auth/auth";
import { AppError } from "@/lib/api/errors";
import {
  createNote,
  getNote,
  listNotes,
  moveToTrash,
  permanentDeleteNote,
  restoreNote,
  updateNote,
} from "@/services/notes.service";

const createdEmails: string[] = [];
async function createUser(label: string) {
  const email = `${label}-${crypto.randomUUID()}@example.test`;
  createdEmails.push(email);
  await auth.api.signUpEmail({ body: { name: label, email, password: "IntegrationPassword123!" } });
  const user = (await db.select().from(users).where(eq(users.email, email)).limit(1))[0];
  if (!user) throw new Error("test user was not created");
  return user;
}
afterEach(async () => {
  for (const email of createdEmails.splice(0)) await db.delete(users).where(eq(users.email, email));
});

describe("notes service integration", () => {
  it("creates, updates with version locking, trashes, restores, and permanently removes", async () => {
    const user = await createUser("owner");
    const note = await createNote(user.id, "結合テスト");
    const updated = await updateNote(user.id, note.id, {
      title: "更新済み",
      contentMd: "# 本文",
      expectedVersion: 1,
    });
    expect(updated.version).toBe(2);
    await expect(
      updateNote(user.id, note.id, { contentMd: "競合", expectedVersion: 1 }),
    ).rejects.toMatchObject({ code: "NOTE_CONFLICT", status: 409 } satisfies Partial<AppError>);
    await moveToTrash(user.id, note.id);
    await restoreNote(user.id, note.id);
    expect((await getNote(user.id, note.id)).deletedAt).toBeNull();
    await moveToTrash(user.id, note.id);
    await permanentDeleteNote(user.id, note.id);
    await expect(getNote(user.id, note.id)).rejects.toMatchObject({ status: 404 });
  });
  it("does not expose another user's note", async () => {
    const owner = await createUser("owner");
    const other = await createUser("other");
    const note = await createNote(owner.id);
    await expect(getNote(other.id, note.id)).rejects.toMatchObject({ status: 404 });
    await expect(
      updateNote(other.id, note.id, { contentMd: "no", expectedVersion: 1 }),
    ).rejects.toMatchObject({ status: 404 });
  });
  it("returns stable, non-overlapping cursor pages", async () => {
    const user = await createUser("pagination");
    await createNote(user.id, "Charlie");
    await createNote(user.id, "Alpha");
    await createNote(user.id, "Bravo");

    const first = await listNotes(user.id, {
      view: "active",
      sort: "title",
      limit: 2,
    });
    expect(first.items.map((note) => note.title)).toEqual(["Alpha", "Bravo"]);
    expect(first.nextCursor).toEqual(expect.any(String));

    const second = await listNotes(user.id, {
      view: "active",
      sort: "title",
      limit: 2,
      cursor: first.nextCursor!,
    });
    expect(second.items.map((note) => note.title)).toEqual(["Charlie"]);
    expect(second.nextCursor).toBeNull();
  });
});
