import { apiError, ok } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/origin";
import { currentUserId } from "@/lib/api/request";
import * as notesService from "@/services/notes.service";
import { z } from "zod";
export const runtime = "nodejs";
const schema = z.object({ noteId: z.uuid() });
export async function POST(request: Request, context: { params: Promise<{ noteId: string }> }) {
  try {
    assertSameOrigin(request);
    const updated = await notesService.restoreNote(
      await currentUserId(request),
      schema.parse(await context.params).noteId,
    );
    return ok(updated);
  } catch (error) {
    return apiError(error);
  }
}
