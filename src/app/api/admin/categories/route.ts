import { assertSameOrigin, handle, json, readJson } from "@/lib/admin/api";
import { requirePermission } from "@/lib/admin/auth/current";
import { createCategory, listCategories } from "@/lib/admin/services/categories";
import { categorySchema } from "@/lib/admin/validation";

export const GET = handle(async () => {
  await requirePermission("blog.view");
  return json({ categories: await listCategories() });
});

export const POST = handle(async (request) => {
  assertSameOrigin(request);
  const actor = await requirePermission("category.manage");
  const input = await readJson(request, categorySchema);
  return json({ category: await createCategory(input, actor) }, { status: 201 });
});
