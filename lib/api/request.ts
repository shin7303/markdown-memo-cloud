import { auth } from "@/lib/auth/auth";
import { errors, AppError } from "./errors";

const MAX_JSON_BYTES = 512 * 1024;

export async function currentUserId(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) throw errors.unauthorized();
  return session.user.id;
}
export async function readJson(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json"))
    throw new AppError("INVALID_CONTENT_TYPE", "JSON形式で送信してください。", 400);
  const contentLength = request.headers.get("content-length");
  if (contentLength && (!/^\d+$/.test(contentLength) || Number(contentLength) > MAX_JSON_BYTES))
    throw new AppError("PAYLOAD_TOO_LARGE", "リクエストが大きすぎます。", 413);
  try {
    const body = await request.text();
    if (new TextEncoder().encode(body).byteLength > MAX_JSON_BYTES)
      throw new AppError("PAYLOAD_TOO_LARGE", "リクエストが大きすぎます。", 413);
    return JSON.parse(body) as unknown;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("INVALID_JSON", "JSON形式が不正です。", 400);
  }
}
