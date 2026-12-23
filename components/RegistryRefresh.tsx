"use client";

import { useTransition } from "react";
import { refreshRegistry } from "@/app/registry/actions";
import { t } from "@/lib/i18n";

export default function RegistryRefresh() {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(refreshRegistry)}
      className="mt-2 font-bold underline"
    >
      {pending ? t("error.retrying") : t("common.retry")}
    </button>
  );
}
