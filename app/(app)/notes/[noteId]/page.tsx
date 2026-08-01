import { notFound } from "next/navigation";
import { NoteWorkspace } from "@/components/notes/note-workspace";
import { requireSession } from "@/lib/auth/session";
import { getNote } from "@/services/notes.service";
import { listTags } from "@/services/tags.service";
import { z } from "zod";
export const dynamic = "force-dynamic";
export default async function NotePage({ params }: { params: Promise<{ noteId: string }> }) {
  const session = await requireSession();
  const parsed = z.uuid().safeParse((await params).noteId);
  if (!parsed.success) notFound();
  const [note, tags] = await Promise.all([
    getNote(session.user.id, parsed.data).catch(() => null),
    listTags(session.user.id),
  ]);
  if (!note || note.deletedAt) notFound();
  return <NoteWorkspace note={note} availableTags={tags} userId={session.user.id} />;
}
