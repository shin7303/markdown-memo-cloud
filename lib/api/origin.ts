import { AppError } from "./errors";
import { getBaseUrl } from "@/lib/auth/base-url";

export function assertSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== getBaseUrl())
    throw new AppError("INVALID_ORIGIN", "無効なリクエストです。", 400);
}
