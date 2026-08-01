import { apiError, noContent } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/origin";
import { currentUserId } from "@/lib/api/request";
import * as notesService from "@/services/notes.service";
import { z } from "zod";
export const runtime = "nodejs";
const schema = z.object({ noteId: z.uuid() });
export async function DELETE(request: Request, context: { params: Promise<{ noteId: string }> }) {
  try {
    assertSameOrigin(request);
    await notesService.permanentDeleteNote(
      await currentUserId(request),
      schema.parse(await context.params).noteId,
    );
    return noContent();
  } catch (error) {
    return apiError(error);
  }
}
