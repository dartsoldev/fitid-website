"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { siteApi } from "./api";

/** Delete one shopper email, after a second tap. */
export function DeleteLeadButton({ storeId, leadId, email }: { storeId: string; leadId: string; email: string }) {
  const router = useRouter();
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      aria-label={sure ? `Confirm: delete ${email}` : `Delete ${email}`}
      className={`inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium disabled:opacity-60 ${sure ? "bg-error text-white" : "text-muted hover:bg-surface hover:text-ink"}`}
      onClick={async () => {
        if (!sure) {
          setSure(true);
          setTimeout(() => setSure(false), 4000);
          return;
        }
        setBusy(true);
        try {
          await siteApi(`/api/stores/${storeId}/leads/${leadId}`, "DELETE");
          router.refresh();
        } catch {
          setBusy(false);
          setSure(false);
        }
      }}
    >
      <Trash2 className="size-3.5" aria-hidden="true" />
      {sure ? "Delete?" : ""}
    </button>
  );
}
