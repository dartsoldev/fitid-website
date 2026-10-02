import { assertSameOrigin, handle, json, readJson } from "@/lib/admin/api";
import { requirePermission } from "@/lib/admin/auth/current";
import { getSeoSettings, updateSeoSettings } from "@/lib/admin/services/settings";
import { seoSettingsSchema } from "@/lib/admin/validation";

export const GET = handle(async () => {
  await requirePermission("seo.manage");
  return json({ settings: await getSeoSettings() });
});

export const PUT = handle(async (request) => {
  assertSameOrigin(request);
  const actor = await requirePermission("seo.manage");
  const input = await readJson(request, seoSettingsSchema);
  return json({ settings: await updateSeoSettings(input, actor) });
});
