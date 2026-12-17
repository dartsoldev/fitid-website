import type { Permission } from "@/lib/admin/permissions";

export interface AdminNavItem {
  label: string;
  href: string;
  icon: "dashboard" | "posts" | "categories" | "media" | "users" | "roles" | "settings" | "audit" | "inbox" | "subscribers" | "customers" | "credits";
  /** Any of these permissions shows the item. Enforcement is server-side. */
  permissions: Permission[];
}

export const adminNav: { heading: string; items: AdminNavItem[] }[] = [
  {
    heading: "Overview",
    items: [
      { label: "Dashboard", href: "/admin", icon: "dashboard", permissions: ["dashboard.view"] },
      { label: "Try-on usage", href: "/admin/usage", icon: "dashboard", permissions: ["dashboard.view"] },
    ],
  },
  {
    heading: "Content",
    items: [
      { label: "Blog posts", href: "/admin/blogs", icon: "posts", permissions: ["blog.view"] },
      { label: "Categories", href: "/admin/categories", icon: "categories", permissions: ["category.manage", "blog.view"] },
      { label: "Media", href: "/admin/media", icon: "media", permissions: ["media.manage"] },
    ],
  },
  {
    heading: "Customers",
    items: [
      { label: "Customers", href: "/admin/customers", icon: "customers", permissions: ["customers.view"] },
      { label: "Credit history", href: "/admin/credits", icon: "credits", permissions: ["customers.view"] },
      { label: "Inbox", href: "/admin/inbox", icon: "inbox", permissions: ["inbox.view"] },
      { label: "Subscribers", href: "/admin/subscribers", icon: "subscribers", permissions: ["inbox.view"] },
    ],
  },
  {
    heading: "Team",
    items: [
      { label: "Users", href: "/admin/users", icon: "users", permissions: ["team.view"] },
      { label: "Roles", href: "/admin/roles", icon: "roles", permissions: ["team.view"] },
    ],
  },
  {
    heading: "System",
    items: [
      { label: "Settings", href: "/admin/settings", icon: "settings", permissions: ["seo.manage", "settings.manage"] },
      { label: "Audit logs", href: "/admin/audit-logs", icon: "audit", permissions: ["audit.view"] },
    ],
  },
];
