import { getLocale } from "@/lib/i18n";

export function truncateAddress(address: string, chars = 4): string {
  if (!address || address.length < chars * 2 + 3) return address;
  return `${address.slice(0, chars + 1)}...${address.slice(-chars)}`;
}

export function formatAddress(address: string, chars = 4): string {
  return truncateAddress(address, chars);
}

export function timeAgo(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime();
  const seconds = Math.floor(diff / 1000);
  const locale = getLocale();
  const rtf = new Intl.RelativeTimeFormat(locale, {
    numeric: "auto",
    style: "short",
  });

  if (seconds < 60) return rtf.format(-seconds, "second");
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return rtf.format(-minutes, "minute");
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return rtf.format(-hours, "hour");
  const days = Math.floor(hours / 24);
  return rtf.format(-days, "day");
}

export function absoluteTime(isoString: string, timezone?: string): string {
  return new Intl.DateTimeFormat(getLocale(), {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    timeZoneName: "short",
    ...(timezone && { timeZone: timezone }),
  }).format(new Date(isoString));
}

/**
 * Amount display preference (#230).
 * Users can choose between stroops (raw) and decimal (XLM) display.
 */
export type AmountUnit = "stroops" | "decimal";

const AMOUNT_UNIT_KEY = "lumina-amount-unit";

export function getAmountUnit(): AmountUnit {
  if (typeof window === "undefined") return "decimal";
  return (localStorage.getItem(AMOUNT_UNIT_KEY) as AmountUnit) || "decimal";
}

export function setAmountUnit(unit: AmountUnit): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(AMOUNT_UNIT_KEY, unit);
}

const STROOP_SCALE = BigInt(10_000_000); // 10^7

/**
 * Convert a decimal XLM string to stroops using BigInt arithmetic.
 * Avoids float rounding: "922337203685.4775807" ↔ 9223372036854775807n exactly.
 */
function decimalToStroops(amount: string): bigint | null {
  const trimmed = amount.trim();
  if (!trimmed) return null;
  const dot = trimmed.indexOf(".");
  if (dot === -1) {
    // Integer XLM — multiply directly
    try {
      return BigInt(trimmed) * STROOP_SCALE;
    } catch {
      return null;
    }
  }
  const whole = trimmed.slice(0, dot) || "0";
  // Pad or truncate fractional part to exactly 7 digits
  const rawFrac = trimmed.slice(dot + 1);
  const frac = rawFrac.padEnd(7, "0").slice(0, 7);
  try {
    return BigInt(whole) * STROOP_SCALE + BigInt(frac);
  } catch {
    return null;
  }
}

/**
 * Format an XLM decimal string for display, respecting the user's unit preference.
 *
 * In stroops mode the decimal string is converted to stroops with BigInt
 * arithmetic so large balances are exact. In decimal mode the existing
 * formatStroops-style path is used, again with BigInt, so the display value
 * is never off by a stroop.
 */
export function formatXLM(amount: string, unit?: AmountUnit): string {
  const resolvedUnit = unit || getAmountUnit();
  if (resolvedUnit === "stroops") {
    const stroops = decimalToStroops(amount);
    if (stroops === null) return amount;
    return stroops.toString();
  }
  // Decimal display: route through the same BigInt formatter as formatStroops
  // so large balances (near int64 max) are shown without float loss.
  const stroops = decimalToStroops(amount);
  if (stroops === null) return amount;
  return formatStroops(stroops);
}

/**
 * Format an amount given in the stake token's smallest unit (stroops — XLM has
 * 7 decimals) as a grouped decimal string.
 *
 * Registry stake and slash amounts are i128 on-chain, which JSON cannot carry
 * exactly as a number, so they arrive as bigint/number/string of stroops.
 * Staking is configured by governance with a SEP-41 token — native XLM via its
 * Stellar Asset Contract is the expected one, hence 7 decimals.
 */
export function formatStroops(stroops: bigint | number | string): string {
  const value = BigInt(stroops);
  // BigInt literals need an ES2020 target; this project builds for ES2017.
  const zero = BigInt(0);
  const one = BigInt(10_000_000);
  const negative = value < zero;
  const abs = negative ? -value : value;
  const whole = abs / one;
  const frac = (abs % one).toString().padStart(7, "0").replace(/0+$/, "");
  const wholeFormatted = new Intl.NumberFormat(getLocale()).format(
    Number(whole),
  );
  return `${negative ? "-" : ""}${wholeFormatted}${frac ? `.${frac}` : ""}`;
}

export function formatOperationType(type: string): string {
  return type
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

const opColors: Record<string, string> = {
  payment: "text-green-400",
  create_account: "text-blue-400",
  path_payment_strict_send: "text-purple-400",
  path_payment_strict_receive: "text-purple-400",
  manage_sell_offer: "text-amber-400",
  manage_buy_offer: "text-amber-400",
  change_trust: "text-cyan-400",
  invoke_host_function: "text-pink-400",
  set_options: "text-slate-400",
};

export function getOperationColor(type: string): string {
  return opColors[type] ?? "text-slate-400";
}

/**
 * Group a decimal string's integer part without going through a float.
 *
 * `supply` arrives as a string precisely because it does not survive one — a
 * token with a large supply and 7 decimals loses digits to `parseFloat`, and
 * the last digits of someone's balance is not a rounding difference. So the
 * digits are grouped as characters and only the fractional tail is trimmed.
 */
export function formatSupply(supply: string): string {
  const [whole = "0", frac] = supply.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const trimmed = frac?.replace(/0+$/, "") ?? "";
  return trimmed ? `${grouped}.${trimmed}` : grouped;
}
