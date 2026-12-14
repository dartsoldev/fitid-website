import { assertSameOrigin, getClientIp, handle, json, readJson, type RouteContext } from "@/lib/admin/api";
import { requirePermission } from "@/lib/admin/auth/current";
import { refreshPublicBlog } from "@/lib/blog";
import { transitionPost } from "@/lib/admin/services/posts";
import { postStatusSchema, type PostStatusAction } from "@/lib/admin/validation";
import type { Permission } from "@/lib/admin/permissions";

/** Which permission each transition needs. Publishing is its own permission. */
const PERMISSION_FOR: Record<PostStatusAction, Permission> = {
  publish: "blog.publish",
  schedule: "blog.publish",
  unpublish: "blog.publish",
  archive: "blog.delete",
  restore: "blog.edit",
};

export const POST = handle<{ id: string }>(async (request, context: RouteContext<{ id: string }>) => {
  assertSameOrigin(request);
  const { action, scheduledAt } = await readJson(request, postStatusSchema);
  const actor = await requirePermission(PERMISSION_FOR[action]);
  const { id } = await context.params;
  const post = await transitionPost(id, action, { scheduledAt }, actor, getClientIp(request));
  refreshPublicBlog();
  return json({ post });
});
