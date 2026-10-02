import type { Metadata } from "next";
import { getCurrentAdmin, hasPermission } from "@/lib/admin/auth/current";
import { listRoles } from "@/lib/admin/services/roles";
import { Forbidden } from "@/components/admin/Forbidden";
import { PageHeader } from "@/components/admin/primitives";
import { RolesManager } from "@/components/admin/team/RolesManager";

export const metadata: Metadata = { title: "Roles" };

export default async function RolesPage() {
  const admin = await getCurrentAdmin();
  if (!hasPermission(admin, "team.view")) return <Forbidden permission="team.view" />;
  const roles = await listRoles();

  return (
    <>
      <PageHeader
        title="Roles"
        description="System roles are fixed bundles of permissions. Create custom roles for anything in between, and fine-tune individual users from the Users page."
      />
      <RolesManager roles={roles} canManage={hasPermission(admin, "team.edit")} />
    </>
  );
}
