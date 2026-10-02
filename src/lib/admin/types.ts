import type { ObjectId } from "mongodb";
import type { Permission } from "./permissions";
import type { RichDoc } from "@/lib/content/schema";

/* ------------------------------------------------------------------ */
/* Admin accounts, roles, sessions                                     */
/* ------------------------------------------------------------------ */

export type AdminStatus = "active" | "invited" | "disabled";

export interface AdminDoc {
  _id: ObjectId;
  name: string;
  email: string; // lower-cased, unique
  passwordHash: string | null; // null until an invitation is accepted
  roleId: ObjectId;
  roleKey: string; // denormalized for fast SUPER_ADMIN checks
  grants: Permission[]; // per-user extra permissions
  denials: Permission[]; // per-user removed permissions
  status: AdminStatus;
  failedLoginCount: number;
  lockedUntil: Date | null;
  lastLoginAt: Date | null;
  invitedBy: ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface RoleDoc {
  _id: ObjectId;
  key: string; // SUPER_ADMIN | ADMIN | MANAGER | EDITOR | custom slug
  name: string;
  description: string;
  permissions: Permission[];
  isSystem: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SessionDoc {
  _id: ObjectId;
  tokenHash: string;
  adminId: ObjectId;
  createdAt: Date;
  lastSeenAt: Date;
  expiresAt: Date; // idle expiry, extended on activity
  absoluteExpiresAt: Date; // hard cap
  ip: string | null;
  userAgent: string | null;
}

export interface InvitationDoc {
  _id: ObjectId;
  adminId: ObjectId;
  tokenHash: string;
  createdBy: ObjectId;
  createdAt: Date;
  expiresAt: Date;
  usedAt: Date | null;
}

export interface PasswordResetDoc {
  _id: ObjectId;
  adminId: ObjectId;
  tokenHash: string;
  createdAt: Date;
  expiresAt: Date;
  usedAt: Date | null;
}

/* ------------------------------------------------------------------ */
/* Blog                                                                */
/* ------------------------------------------------------------------ */

export type PostStatus = "draft" | "scheduled" | "published" | "archived";

export interface PostSeo {
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  focusKeyword: string;
  noindex: boolean;
}

export interface PostSocial {
  ogTitle: string;
  ogDescription: string;
  ogImage: string; // URL
}

export interface PostDoc {
  _id: ObjectId;
  title: string;
  slug: string;
  excerpt: string;
  content: RichDoc;
  featuredImage: string; // URL, may be empty
  featuredImageAlt: string;
  authorId: ObjectId | null;
  authorName: string; // snapshot for public rendering
  categoryId: ObjectId | null;
  tags: string[]; // tag slugs
  status: PostStatus;
  seo: PostSeo;
  social: PostSocial;
  createdAt: Date;
  updatedAt: Date;
  publishedAt: Date | null;
  scheduledAt: Date | null;
  createdBy: ObjectId | null;
  updatedBy: ObjectId | null;
}

export interface CategoryDoc {
  _id: ObjectId;
  name: string;
  slug: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TagDoc {
  _id: ObjectId;
  name: string;
  slug: string;
  createdAt: Date;
}

/* ------------------------------------------------------------------ */
/* Media, audit, settings                                              */
/* ------------------------------------------------------------------ */

export interface MediaDoc {
  _id: ObjectId;
  storageKey: string; // provider-specific key (never the original filename)
  url: string; // public URL
  originalName: string; // for display only, sanitized
  title: string;
  alt: string;
  mimeType: string;
  size: number; // bytes, after optimization
  width: number | null;
  height: number | null;
  uploadedBy: ObjectId | null;
  createdAt: Date;
}

export interface AuditLogDoc {
  _id: ObjectId;
  actorId: ObjectId | null;
  actorEmail: string | null;
  action: string; // e.g. "auth.login", "blog.publish"
  resourceType: string | null; // "post" | "admin" | "role" | ...
  resourceId: string | null;
  metadata: Record<string, unknown>;
  ip: string | null;
  createdAt: Date;
}

export interface SeoSettingsDoc {
  _id: string; // "default"
  blogTitleSuffix: string;
  blogDefaultDescription: string;
  defaultOgImage: string;
  twitterHandle: string;
  updatedAt: Date;
  updatedBy: ObjectId | null;
}
