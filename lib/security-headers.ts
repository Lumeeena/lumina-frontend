/**
 * Response headers sent on every route.
 * - The explorer is never meant to be framed, so another site cannot overlay its own controls on it
 *   (click-jacking). `X-Frame-Options` covers older browsers, `frame-ancestors` is the modern
 *   equivalent and wins where both are supported.
 * - Addresses and transaction hashes appear in URLs, so cross-origin requests get only the origin.
 * - The app uses none of these browser features (only the clipboard, which is left alone), so they
 *   are turned off for it and anything it embeds.
 */
export const SECURITY_HEADERS: ReadonlyArray<{ key: string; value: string }> = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), hid=(), browsing-topics=()",
  },
];
