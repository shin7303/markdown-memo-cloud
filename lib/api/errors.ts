export class AppError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number,
    public details?: Record<string, unknown>,
  ) {
    super(message);
  }
}
export const errors = {
  unauthorized: () =>
    new AppError(
      "UNAUTHORIZED",
      "セッションの有効期限が切れました。再度ログインしてください。",
      401,
    ),
  notFound: () => new AppError("NOT_FOUND", "メモが見つかりません。", 404),
  conflict: () => new AppError("NOTE_CONFLICT", "別の端末でこのメモが更新されました。", 409),
  validation: (message: string) => new AppError("VALIDATION_ERROR", message, 422),
};
