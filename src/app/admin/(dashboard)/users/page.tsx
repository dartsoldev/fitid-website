import type { Metadata } from "next";
import { getCurrentAdmin, hasPermission, serializeAdmin } from "@/lib/admin/auth/current";
import { listAdmins } from "@/lib/admin/services/admins";
import { listRoles } from "@/lib/admin/services/roles";
import { Forbidden } from "@/components/admin/Forbidden";
import { PageHeader } from "@/components/admin/primitives";
import { TeamManager } from "@/components/admin/team/TeamManager";
import { isEmailDeliveryConfigured } from "@/lib/email";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage() {
  const admin = await getCurrentAdmin();
  if (!hasPermission(admin, "team.view")) return <Forbidden permission="team.view" />;
  const [admins, roles] = await Promise.all([listAdmins(admin!), listRoles()]);

  return (
    <>
      <PageHeader
        title="Users"
        description="Staff accounts for this website. Invitations let each person set their own password — nobody can see anyone else's."
      />
      <TeamManager admins={admins} roles={roles} current={serializeAdmin(admin!)} emailConfigured={isEmailDeliveryConfigured()} />
    </>
  );
}
