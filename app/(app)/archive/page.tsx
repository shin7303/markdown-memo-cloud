import { NoteList } from "@/components/notes/note-list";
import { requireSession } from "@/lib/auth/session";
import { listNotes } from "@/services/notes.service";
export const dynamic = "force-dynamic";
export default async function ArchivePage() {
  const session = await requireSession("/archive");
  const data = await listNotes(session.user.id, { view: "archived", sort: "updated", limit: 30 });
  return <NoteList items={data.items} title="アーカイブ" emptyText="アーカイブはありません。" />;
}
