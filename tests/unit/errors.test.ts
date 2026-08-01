import { describe, expect, it } from "vitest";
import { apiError } from "@/lib/api/response";
import { errors } from "@/lib/api/errors";

describe("API errors", () => {
  it("maps conflict safely", async () => {
    const response = apiError(errors.conflict());
    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toMatchObject({ error: { code: "NOTE_CONFLICT" } });
  });
});
