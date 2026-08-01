import { NoteList } from "@/components/notes/note-list";
import { requireSession } from "@/lib/auth/session";
import { listNotes } from "@/services/notes.service";
export const dynamic = "force-dynamic";
export default async function NotesPage() {
  const session = await requireSession("/notes");
  const data = await listNotes(session.user.id, { view: "active", sort: "updated", limit: 30 });
  return (
    <NoteList
      items={data.items}
      nextCursor={data.nextCursor}
      view="active"
      title="メモ"
      emptyText="メモはまだありません。"
    />
  );
}
