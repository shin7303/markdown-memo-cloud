export type Cursor = { value: string; id: string; pinned?: boolean };
export function encodeCursor(cursor: Cursor): string {
  return Buffer.from(JSON.stringify(cursor), "utf8").toString("base64url");
}
export function decodeCursor(input: string): Cursor | null {
  try {
    const value = JSON.parse(Buffer.from(input, "base64url").toString("utf8"));
    return typeof value.value === "string" &&
      typeof value.id === "string" &&
      (value.pinned === undefined || typeof value.pinned === "boolean")
      ? value
      : null;
  } catch {
    return null;
  }
}
