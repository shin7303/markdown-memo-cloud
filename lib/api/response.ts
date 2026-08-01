import { ZodError } from "zod";
import { AppError } from "./errors";

export function ok<T>(data: T, init?: ResponseInit) {
  return Response.json({ data }, init);
}
export function noContent() {
  return new Response(null, { status: 204 });
}
export function apiError(error: unknown) {
  if (error instanceof AppError)
    return Response.json(
      { error: { code: error.code, message: error.message, details: error.details ?? {} } },
      { status: error.status },
    );
  if (error instanceof ZodError)
    return Response.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "入力内容を確認してください。",
          details: { fields: error.flatten().fieldErrors },
        },
      },
      { status: 422 },
    );
  return Response.json(
    {
      error: {
        code: "INTERNAL_ERROR",
        message: "処理に失敗しました。時間をおいて再試行してください。",
        details: {},
      },
    },
    { status: 500 },
  );
}
