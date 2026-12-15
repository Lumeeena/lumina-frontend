/**
 * Response headers sent on every route. The explorer is never meant to be framed, so another site
 * cannot overlay its own controls on it (click-jacking). `X-Frame-Options` covers older browsers,
 * `frame-ancestors` is the modern equivalent and wins where both are supported.
 */
export const SECURITY_HEADERS: ReadonlyArray<{ key: string; value: string }> = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
];
