import { describe, expect, it } from "vitest";
import { GET } from "./route";

describe("health API route", () => {
  it("returns HTTP 200 and the expected health payload", async () => {
    const response = GET();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("application/json");
    expect(await response.json()).toStrictEqual({ status: "ok" });
  });
});
