import { NoteList } from "@/components/notes/note-list";
import { requireSession } from "@/lib/auth/session";
import { listNotes } from "@/services/notes.service";
export const dynamic = "force-dynamic";
export default async function TrashPage() {
  const session = await requireSession("/trash");
  const data = await listNotes(session.user.id, { view: "trash", sort: "updated", limit: 30 });
  return (
    <NoteList
      items={data.items}
      nextCursor={data.nextCursor}
      view="trash"
      title="ゴミ箱"
      emptyText="ゴミ箱は空です。"
      allowCreate={false}
    />
  );
}
