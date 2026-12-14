import { assertSameOrigin, getClientIp, handle, json, readJson, type RouteContext } from "@/lib/admin/api";
import { requirePermission } from "@/lib/admin/auth/current";
import { refreshPublicBlog } from "@/lib/blog";
import { deletePost, getPost, updatePost } from "@/lib/admin/services/posts";
import { postInputSchema } from "@/lib/admin/validation";

type Ctx = RouteContext<{ id: string }>;

export const GET = handle<{ id: string }>(async (_request, context: Ctx) => {
  await requirePermission("blog.view");
  const { id } = await context.params;
  return json({ post: await getPost(id) });
});

export const PUT = handle<{ id: string }>(async (request, context: Ctx) => {
  assertSameOrigin(request);
  const actor = await requirePermission("blog.edit");
  const { id } = await context.params;
  const input = await readJson(request, postInputSchema);
  const post = await updatePost(id, input, actor, getClientIp(request));
  refreshPublicBlog();
  return json({ post });
});

export const DELETE = handle<{ id: string }>(async (request, context: Ctx) => {
  assertSameOrigin(request);
  const actor = await requirePermission("blog.delete");
  const { id } = await context.params;
  await deletePost(id, actor, getClientIp(request));
  refreshPublicBlog();
  return json({ ok: true });
});
