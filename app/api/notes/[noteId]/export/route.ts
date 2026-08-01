import { currentUserId } from "@/lib/api/request";
import { apiError } from "@/lib/api/response";
import { exportOne } from "@/services/export.service";
import { z } from "zod";
export const runtime = "nodejs";
const schema = z.object({ noteId: z.uuid() });
export async function GET(request: Request, context: { params: Promise<{ noteId: string }> }) {
  try {
    const result = await exportOne(
      await currentUserId(request),
      schema.parse(await context.params).noteId,
    );
    return new Response(result.content, {
      headers: {
        "content-type": "text/markdown; charset=utf-8",
        "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(result.filename)}`,
      },
    });
  } catch (error) {
    return apiError(error);
  }
}
