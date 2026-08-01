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
    return ok(
      await notesService.duplicateNote(
        await currentUserId(request),
        schema.parse(await context.params).noteId,
      ),
      { status: 201 },
    );
  } catch (error) {
    return apiError(error);
  }
}
