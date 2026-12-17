/**
 * Permission catalogue and system role definitions.
 *
 * Authorization is permission-based everywhere; role names are only a
 * convenient way to assign a bundle of permissions. SUPER_ADMIN always
 * resolves to the full set (see `resolvePermissions`).
 */

export const PERMISSIONS = {
  "dashboard.view": "View the admin dashboard",
  "blog.view": "View blog posts in the CMS",
  "blog.create": "Create blog posts",
  "blog.edit": "Edit blog posts",
  "blog.delete": "Delete and archive blog posts",
  "blog.publish": "Publish, schedule and unpublish blog posts",
  "category.manage": "Manage blog categories and tags",
  "media.manage": "Upload and manage media",
  "team.view": "View team members",
  "team.invite": "Invite team members",
  "team.edit": "Change roles and permissions",
  "team.remove": "Deactivate and revoke team members",
  "seo.manage": "Manage SEO settings",
  "settings.manage": "Manage site settings",
  "audit.view": "View audit logs",
  "customers.view": "View customers and their credits",
  "customers.manage": "Give or remove credits and block customers",
  "inbox.view": "View contact messages and subscribers",
  "inbox.manage": "Reply to messages and remove messages or subscribers",
} as const;

export type Permission = keyof typeof PERMISSIONS;

export const ALL_PERMISSIONS = Object.keys(PERMISSIONS) as Permission[];

export function isPermission(value: string): value is Permission {
  return Object.prototype.hasOwnProperty.call(PERMISSIONS, value);
}

export type SystemRoleKey = "SUPER_ADMIN" | "ADMIN" | "MANAGER" | "EDITOR";

export interface RoleDefinition {
  key: SystemRoleKey;
  name: string;
  description: string;
  permissions: Permission[];
}

const editorPermissions: Permission[] = [
  "dashboard.view",
  "blog.view",
  "blog.create",
  "blog.edit",
  "media.manage",
];

const managerPermissions: Permission[] = [
  ...editorPermissions,
  "blog.publish",
  "blog.delete",
  "category.manage",
  "team.view",
  "seo.manage",
  "audit.view",
  "inbox.view",
  "customers.view",
];

const adminPermissions: Permission[] = [...managerPermissions, "team.invite", "team.edit", "team.remove", "settings.manage", "inbox.manage", "customers.manage"];

export const SYSTEM_ROLES: RoleDefinition[] = [
  {
    key: "SUPER_ADMIN",
    name: "Super Admin",
    description: "Full access to everything, including team and settings.",
    permissions: ALL_PERMISSIONS,
  },
  {
    key: "ADMIN",
    name: "Admin",
    description: "Manages content, team and settings.",
    permissions: adminPermissions,
  },
  {
    key: "MANAGER",
    name: "Manager",
    description: "Manages content end-to-end including publishing.",
    permissions: managerPermissions,
  },
  {
    key: "EDITOR",
    name: "Editor",
    description: "Writes and edits posts; cannot publish.",
    permissions: editorPermissions,
  },
];


/** Group permissions for the UI. */
export const PERMISSION_GROUPS: { label: string; permissions: Permission[] }[] = [
  { label: "Dashboard", permissions: ["dashboard.view"] },
  { label: "Blog", permissions: ["blog.view", "blog.create", "blog.edit", "blog.publish", "blog.delete"] },
  { label: "Content", permissions: ["category.manage", "media.manage"] },
  { label: "Team", permissions: ["team.view", "team.invite", "team.edit", "team.remove"] },
  { label: "Customers", permissions: ["customers.view", "customers.manage", "inbox.view", "inbox.manage"] },
  { label: "Site", permissions: ["seo.manage", "settings.manage", "audit.view"] },
];

/**
 * Effective permissions = role permissions + explicit grants − explicit denials.
 * SUPER_ADMIN ignores overrides and always gets everything.
 */
export function resolvePermissions(input: {
  roleKey: string;
  rolePermissions: string[];
  grants?: string[];
  denials?: string[];
}): Set<Permission> {
  if (input.roleKey === "SUPER_ADMIN") return new Set(ALL_PERMISSIONS);
  const result = new Set<Permission>();
  for (const p of input.rolePermissions) if (isPermission(p)) result.add(p);
  for (const p of input.grants ?? []) if (isPermission(p)) result.add(p);
  for (const p of input.denials ?? []) if (isPermission(p)) result.delete(p);
  return result;
}
