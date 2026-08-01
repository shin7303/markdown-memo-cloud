import { currentUserId } from "@/lib/api/request";
import { apiError } from "@/lib/api/response";
import { exportAll } from "@/services/export.service";
export const runtime = "nodejs";
export async function GET(request: Request) {
  try {
    const bytes = await exportAll(await currentUserId(request));
    const stamp = new Date()
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d+Z/, "Z");
    return new Response(Buffer.from(bytes), {
      headers: {
        "content-type": "application/zip",
        "content-disposition": `attachment; filename=markdown-memo-cloud-export-${stamp}.zip`,
      },
    });
  } catch (error) {
    return apiError(error);
  }
}
