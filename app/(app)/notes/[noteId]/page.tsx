import { notFound } from "next/navigation";
import { NoteWorkspace } from "@/components/notes/note-workspace";
import { requireSession } from "@/lib/auth/session";
import { getNote } from "@/services/notes.service";
import { z } from "zod";
export const dynamic = "force-dynamic";
export default async function NotePage({ params }: { params: Promise<{ noteId: string }> }) {
  const session = await requireSession();
  const parsed = z.uuid().safeParse((await params).noteId);
  if (!parsed.success) notFound();
  const note = await getNote(session.user.id, parsed.data).catch(() => null);
  if (!note || note.deletedAt) notFound();
  return <NoteWorkspace note={note} userId={session.user.id} />;
}
