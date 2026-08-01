import { apiError, noContent, ok } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/origin";
import { currentUserId, readJson } from "@/lib/api/request";
import { updateNoteSchema } from "@/lib/validators/notes";
import * as notesService from "@/services/notes.service";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const paramsSchema = z.object({ noteId: z.uuid() });
export async function GET(request: Request, context: { params: Promise<{ noteId: string }> }) {
  try {
    const userId = await currentUserId(request);
    const { noteId } = paramsSchema.parse(await context.params);
    return ok(await notesService.getNote(userId, noteId));
  } catch (error) {
    return apiError(error);
  }
}
export async function PATCH(request: Request, context: { params: Promise<{ noteId: string }> }) {
  try {
    assertSameOrigin(request);
    const userId = await currentUserId(request);
    const { noteId } = paramsSchema.parse(await context.params);
    const patch = updateNoteSchema.parse(await readJson(request));
    const updated = await notesService.updateNote(userId, noteId, patch);
    return ok({
      id: updated.id,
      version: updated.version,
      updatedAt: updated.updatedAt,
      clientMutationId: patch.clientMutationId,
    });
  } catch (error) {
    return apiError(error);
  }
}
export async function DELETE(request: Request, context: { params: Promise<{ noteId: string }> }) {
  try {
    assertSameOrigin(request);
    const userId = await currentUserId(request);
    const { noteId } = paramsSchema.parse(await context.params);
    await notesService.moveToTrash(userId, noteId);
    return noContent();
  } catch (error) {
    return apiError(error);
  }
}
