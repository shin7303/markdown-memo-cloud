import { apiError, noContent, ok } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/origin";
import { currentUserId, readJson } from "@/lib/api/request";
import { tagSchema } from "@/lib/validators/notes";
import * as tagsService from "@/services/tags.service";
import { z } from "zod";
export const runtime = "nodejs";
const schema = z.object({ tagId: z.uuid() });
export async function PATCH(request: Request, context: { params: Promise<{ tagId: string }> }) {
  try {
    assertSameOrigin(request);
    const tag = await tagsService.renameTag(
      await currentUserId(request),
      schema.parse(await context.params).tagId,
      tagSchema.parse(await readJson(request)).name,
    );
    return ok(tag);
  } catch (error) {
    return apiError(error);
  }
}
export async function DELETE(request: Request, context: { params: Promise<{ tagId: string }> }) {
  try {
    assertSameOrigin(request);
    await tagsService.deleteTag(
      await currentUserId(request),
      schema.parse(await context.params).tagId,
    );
    return noContent();
  } catch (error) {
    return apiError(error);
  }
}
