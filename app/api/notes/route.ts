import { apiError, ok } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/origin";
import { currentUserId, readJson } from "@/lib/api/request";
import { createNoteSchema, listNotesSchema } from "@/lib/validators/notes";
import * as notesService from "@/services/notes.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  try {
    const userId = await currentUserId(request);
    const query = Object.fromEntries(new URL(request.url).searchParams);
    return ok(await notesService.listNotes(userId, listNotesSchema.parse(query)));
  } catch (error) {
    return apiError(error);
  }
}
export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const userId = await currentUserId(request);
    const raw =
      request.headers.get("content-length") && Number(request.headers.get("content-length")) > 0
        ? await readJson(request)
        : {};
    const note = await notesService.createNote(userId, createNoteSchema.parse(raw).title);
    return ok(
      { id: note.id, title: note.title, version: note.version, createdAt: note.createdAt },
      { status: 201 },
    );
  } catch (error) {
    return apiError(error);
  }
}
