"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  ChevronsLeft,
  ChevronsRight,
  ExternalLink,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Inbox,
  MailPlus,
  LayoutDashboard,
  LogOut,
  Menu,
  ScrollText,
  Settings,
  ShieldCheck,
  UserRound,
  Coins,
  Users,
  X,
} from "lucide-react";
import { adminNav, type AdminNavItem } from "@/constants/admin-nav";
import type { SerializedAdmin } from "@/lib/admin/auth/current";
import { api } from "@/lib/admin/client";
import { LogoMark } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";

const icons = {
  dashboard: LayoutDashboard,
  posts: FileText,
  categories: FolderOpen,
  media: ImageIcon,
  users: Users,
  roles: ShieldCheck,
  settings: Settings,
  audit: ScrollText,
  inbox: Inbox,
  customers: UserRound,
  credits: Coins,
  subscribers: MailPlus,
} as const;

interface AdminShellProps {
  admin: SerializedAdmin;
  children: ReactNode;
}

/**
 * Desktop: fixed sidebar (collapsible to icons on tablet/desktop).
 * Mobile: hamburger + full-height drawer.
 */
export function AdminShell({ admin, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const [signingOut, setSigningOut] = useState(false);

  if (lastPath !== pathname) {
    setLastPath(pathname);
    if (drawerOpen) setDrawerOpen(false);
  }

  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem("fitid.admin.sidebar") === "collapsed");
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen]);

  function toggleCollapsed() {
    setCollapsed((v) => {
      try {
        window.localStorage.setItem("fitid.admin.sidebar", v ? "expanded" : "collapsed");
      } catch {
        /* ignore */
      }
      return !v;
    });
  }

  async function signOut() {
    setSigningOut(true);
    try {
      await api("/api/admin/auth/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  }

  const visibleGroups = adminNav
    .map((group) => ({ ...group, items: group.items.filter((item) => item.permissions.some((p) => admin.permissions.includes(p))) }))
    .filter((group) => group.items.length > 0);

  const isActive = (item: AdminNavItem) => (item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href));

  const nav = (showLabels: boolean) => (
    <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-4">
      {visibleGroups.map((group) => (
        <div key={group.heading} className="mb-5">
          {showLabels ? (
            <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">{group.heading}</p>
          ) : (
            <div className="mx-3 mb-2 border-t border-line" aria-hidden="true" />
          )}
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = icons[item.icon];
              const active = isActive(item);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    title={showLabels ? undefined : item.label}
                    className={cn(
                      "flex min-h-10 items-center gap-3 rounded-lg px-3 text-[14px] font-medium transition-colors",
                      active ? "bg-primary-50 text-primary-500" : "text-ink/80 hover:bg-surface hover:text-ink",
                      !showLabels && "justify-center px-0",
                    )}
                  >
                    <Icon className="size-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    {showLabels ? <span>{item.label}</span> : <span className="sr-only">{item.label}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const userBlock = (showLabels: boolean) => (
    <div className={cn("border-t border-line p-3", !showLabels && "flex flex-col items-center")}>
      {showLabels ? (
        <div className="mb-2 px-2">
          <p className="truncate text-sm font-medium text-ink">{admin.name}</p>
          <p className="truncate text-xs text-muted">{admin.roleName}</p>
        </div>
      ) : null}
      <button
        type="button"
        onClick={signOut}
        disabled={signingOut}
        title="Sign out"
        className={cn(
          "flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-[14px] font-medium text-ink/80 hover:bg-surface hover:text-ink disabled:opacity-60",
          !showLabels && "justify-center px-0",
        )}
      >
        <LogOut className="size-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
        {showLabels ? <span>{signingOut ? "Signing out…" : "Sign out"}</span> : <span className="sr-only">Sign out</span>}
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface">
      {/* Desktop / tablet sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-line bg-white transition-[width] duration-200 md:flex",
          collapsed ? "w-[68px]" : "w-64",
        )}
      >
        <div className={cn("flex h-16 items-center border-b border-line", collapsed ? "justify-center" : "gap-2 px-5")}>
          <Link href="/admin" className="flex items-center gap-2 rounded-md" aria-label="Admin dashboard">
            <LogoMark />
            {!collapsed ? <span className="text-base font-semibold tracking-tight text-ink">Tryonclick Admin</span> : null}
          </Link>
        </div>
        {nav(!collapsed)}
        {userBlock(!collapsed)}
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="flex h-11 items-center justify-center border-t border-line text-muted hover:bg-surface hover:text-ink"
        >
          {collapsed ? <ChevronsRight className="size-4" aria-hidden="true" /> : <ChevronsLeft className="size-4" aria-hidden="true" />}
        </button>
      </aside>

      {/* Mobile drawer */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-40 md:hidden">
          <button type="button" aria-label="Close menu" onClick={() => setDrawerOpen(false)} className="absolute inset-0 bg-ink/40" />
          <div role="dialog" aria-modal="true" aria-label="Admin navigation" className="absolute inset-y-0 left-0 flex w-[min(20rem,85vw)] flex-col bg-white shadow-float">
            <div className="flex h-16 items-center justify-between border-b border-line px-4">
              <span className="flex items-center gap-2 text-base font-semibold text-ink">
                <LogoMark /> Tryonclick Admin
              </span>
              <button type="button" aria-label="Close menu" onClick={() => setDrawerOpen(false)} className="inline-flex size-11 items-center justify-center rounded-md hover:bg-surface">
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            {nav(true)}
            {userBlock(true)}
          </div>
        </div>
      ) : null}

      {/* Main column */}
      <div className={cn("flex min-h-screen flex-col transition-[padding] duration-200", collapsed ? "md:pl-[68px]" : "md:pl-64")}>
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-line bg-white/90 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex size-11 items-center justify-center rounded-md text-ink hover:bg-surface md:hidden"
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>
            <span className="text-sm font-medium text-muted md:hidden">Tryonclick Admin</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              rel="noopener"
              className="inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-sm font-medium text-muted hover:bg-surface hover:text-ink"
            >
              View site <ExternalLink className="size-3.5" aria-hidden="true" />
            </Link>
            <span className="hidden text-sm text-muted sm:inline" title={admin.email}>
              {admin.email}
            </span>
          </div>
        </header>
        <main id="admin-main" className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
