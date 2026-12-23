"use client";

import { useSyncExternalStore } from "react";
import { timeAgo, absoluteTime } from "@/lib/formatters";
import { t } from "@/lib/i18n";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export default function TimeAgo({ isoString }: { isoString: string }) {
  // The ISO value is identical across clocks, locales and time zones during
  // hydration. Local relative/absolute formatting starts after hydration.
  const hydrated = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  if (!hydrated) return <time dateTime={isoString} title={isoString}>{isoString}</time>;
  const absolute = absoluteTime(isoString);
  const relative = timeAgo(isoString);
  return <time dateTime={isoString} title={t("common.timeWithTimezone", { time: absolute })} aria-label={t("common.timeAriaLabel", { relative, absolute })}>{relative}</time>;
}
