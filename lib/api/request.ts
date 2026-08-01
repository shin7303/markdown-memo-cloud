import { auth } from "@/lib/auth/auth";
import { errors, AppError } from "./errors";

export async function currentUserId(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) throw errors.unauthorized();
  return session.user.id;
}
export async function readJson(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json"))
    throw new AppError("INVALID_CONTENT_TYPE", "JSON形式で送信してください。", 400);
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > 120_000) throw new AppError("PAYLOAD_TOO_LARGE", "リクエストが大きすぎます。", 413);
  try {
    return await request.json();
  } catch {
    throw new AppError("INVALID_JSON", "JSON形式が不正です。", 400);
  }
}
