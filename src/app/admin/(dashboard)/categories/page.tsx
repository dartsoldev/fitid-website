import type { Metadata } from "next";
import { getCurrentAdmin, hasAnyPermission, hasPermission } from "@/lib/admin/auth/current";
import { listCategories, listTags } from "@/lib/admin/services/categories";
import { CategoryManager } from "@/components/admin/CategoryManager";
import { Forbidden } from "@/components/admin/Forbidden";
import { PageHeader, Panel } from "@/components/admin/primitives";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const admin = await getCurrentAdmin();
  if (!hasAnyPermission(admin, ["category.manage", "blog.view"])) return <Forbidden permission="category.manage" />;
  const [categories, tags] = await Promise.all([listCategories(), listTags()]);

  return (
    <>
      <PageHeader title="Categories" description="Each post belongs to one category. Tags are free-form and created from the editor." />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CategoryManager initial={categories} canManage={hasPermission(admin, "category.manage")} />
        </div>
        <Panel title="Tags in use" description="Created automatically when saved on a post.">
          {tags.length === 0 ? (
            <p className="text-sm text-muted">No tags yet.</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <li key={tag.slug}>
                  <Badge>{tag.name}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
