"use client";

import { openConsentSettings } from "@/lib/tracking/client";

/** Footer link that opens the cookie banner again, so a visitor can change their mind. */
export function CookieSettingsButton() {
  return (
    <button type="button" onClick={openConsentSettings} className="text-xs underline underline-offset-2 hover:text-ink">
      Cookie settings
    </button>
  );
}
