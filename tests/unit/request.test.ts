import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth/auth", () => ({ auth: {} }));

import { readJson } from "@/lib/api/request";

describe("readJson", () => {
  it("parses an application/json request", async () => {
    const request = new Request("http://example.test/api", {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ title: "memo" }),
    });
    await expect(readJson(request)).resolves.toEqual({ title: "memo" });
  });

  it("rejects a body over the byte limit even without Content-Length", async () => {
    const request = new Request("http://example.test/api", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ value: "x".repeat(512 * 1024) }),
    });
    await expect(readJson(request)).rejects.toMatchObject({
      code: "PAYLOAD_TOO_LARGE",
      status: 413,
    });
  });

  it("rejects malformed JSON", async () => {
    const request = new Request("http://example.test/api", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{",
    });
    await expect(readJson(request)).rejects.toMatchObject({ code: "INVALID_JSON", status: 400 });
  });
});
