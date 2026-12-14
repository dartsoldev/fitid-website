import { assertSameOrigin, handle, json, readJson, type RouteContext } from "@/lib/admin/api";
import { requirePermission } from "@/lib/admin/auth/current";
import { refreshPublicBlog } from "@/lib/blog";
import { deleteCategory, updateCategory } from "@/lib/admin/services/categories";
import { categorySchema } from "@/lib/admin/validation";

type Ctx = RouteContext<{ id: string }>;

export const PATCH = handle<{ id: string }>(async (request, context: Ctx) => {
  assertSameOrigin(request);
  const actor = await requirePermission("category.manage");
  const { id } = await context.params;
  const input = await readJson(request, categorySchema.partial());
  await updateCategory(id, input, actor);
  refreshPublicBlog();
  return json({ ok: true });
});

export const DELETE = handle<{ id: string }>(async (request, context: Ctx) => {
  assertSameOrigin(request);
  const actor = await requirePermission("category.manage");
  const { id } = await context.params;
  await deleteCategory(id, actor);
  refreshPublicBlog();
  return json({ ok: true });
});
