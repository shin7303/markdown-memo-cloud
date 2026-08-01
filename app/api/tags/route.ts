import { apiError, ok } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/origin";
import { currentUserId, readJson } from "@/lib/api/request";
import { tagSchema } from "@/lib/validators/notes";
import * as tagsService from "@/services/tags.service";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  try {
    return ok(await tagsService.listTags(await currentUserId(request)));
  } catch (error) {
    return apiError(error);
  }
}
export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const tag = await tagsService.createTag(
      await currentUserId(request),
      tagSchema.parse(await readJson(request)).name,
    );
    return ok(tag, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
