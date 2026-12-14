import { assertSameOrigin, handle, json, readJson } from "@/lib/admin/api";
import { requirePermission } from "@/lib/admin/auth/current";
import { refreshPublicBlog } from "@/lib/blog";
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
  const category = await createCategory(input, actor);
  refreshPublicBlog();
  return json({ category }, { status: 201 });
});
