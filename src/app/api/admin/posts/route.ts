import { assertSameOrigin, getClientIp, handle, json, readJson } from "@/lib/admin/api";
import { requirePermission } from "@/lib/admin/auth/current";
import { refreshPublicBlog } from "@/lib/blog";
import { createPost, listPosts } from "@/lib/admin/services/posts";
import { postInputSchema, postListQuerySchema } from "@/lib/admin/validation";

export const GET = handle(async (request) => {
  await requirePermission("blog.view");
  const query = postListQuerySchema.parse(Object.fromEntries(request.nextUrl.searchParams));
  return json(await listPosts(query));
});

export const POST = handle(async (request) => {
  assertSameOrigin(request);
  const actor = await requirePermission("blog.create");
  const input = await readJson(request, postInputSchema);
  const post = await createPost(input, actor, getClientIp(request));
  refreshPublicBlog();
  return json({ post }, { status: 201 });
});
