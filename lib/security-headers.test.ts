import { describe, expect, it } from "vitest";
import config from "../next.config";
import { SECURITY_HEADERS } from "./security-headers";

describe("security headers", () => {
  it("refuse framing and set referrer and permissions policies on every route", async () => {
    const nextConfig = await config();
    const rules = await nextConfig.headers!();
    const all = rules.find((rule) => rule.source === "/:path*");

    expect(all?.headers).toEqual(SECURITY_HEADERS);
    expect(
      Object.fromEntries(all!.headers.map((h) => [h.key, h.value])),
    ).toEqual({
      "X-Frame-Options": "DENY",
      "Content-Security-Policy": "frame-ancestors 'none'",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Permissions-Policy":
        "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), hid=(), browsing-topics=()",
    });
  });
});
