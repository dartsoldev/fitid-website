import { z } from "zod";
import { PASSWORD_MIN_LENGTH } from "./constants";

/** Shared zod schemas for admin inputs (API routes + server actions). */

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const email = z.string().trim().toLowerCase().email("Enter a valid email address.").max(254);
const password = z.string().min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters.`).max(200);
const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id.");
const urlOrEmpty = z
  .string()
  .trim()
  .max(2048)
  .refine((v) => v === "" || v.startsWith("/") || /^https?:\/\//i.test(v), "Enter a valid URL.");
const slug = z.string().trim().toLowerCase().max(120).regex(SLUG_REGEX, "Use lowercase letters, numbers and hyphens.");
const permissionList = z.array(z.string().max(40)).max(50).default([]);

/* Auth */
export const loginSchema = z.object({ email, password: z.string().min(1, "Password is required.").max(200) });
export const forgotPasswordSchema = z.object({ email });
export const resetPasswordSchema = z.object({ token: z.string().min(20).max(300), password });
export const acceptInviteSchema = z.object({
  token: z.string().min(20).max(300),
  password,
  name: z.string().trim().min(2).max(100).optional(),
});

/* Team */
export const inviteAdminSchema = z.object({
  name: z.string().trim().min(2, "Enter a name.").max(100),
  email,
  roleId: objectId,
  grants: permissionList,
  denials: permissionList,
});

export const updateAdminSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  roleId: objectId.optional(),
  grants: permissionList.optional(),
  denials: permissionList.optional(),
});

export const adminStatusSchema = z.object({ status: z.enum(["active", "disabled"]) });

/* Roles */
export const roleSchema = z.object({
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().max(300).default(""),
  permissions: permissionList,
});

/* Categories */
export const categorySchema = z.object({
  name: z.string().trim().min(2, "Enter a name.").max(60),
  slug: slug.optional(),
  description: z.string().trim().max(300).default(""),
});

/* Posts */
export const postInputSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(200),
  slug: slug.optional().or(z.literal("")),
  excerpt: z.string().trim().max(500).default(""),
  content: z.unknown(),
  featuredImage: urlOrEmpty.default(""),
  featuredImageAlt: z.string().trim().max(300).default(""),
  categoryId: objectId.nullable().default(null),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  seo: z
    .object({
      metaTitle: z.string().trim().max(120).default(""),
      metaDescription: z.string().trim().max(320).default(""),
      canonicalUrl: urlOrEmpty.default(""),
      focusKeyword: z.string().trim().max(80).default(""),
      noindex: z.boolean().default(false),
    })
    .default({ metaTitle: "", metaDescription: "", canonicalUrl: "", focusKeyword: "", noindex: false }),
  social: z
    .object({
      ogTitle: z.string().trim().max(120).default(""),
      ogDescription: z.string().trim().max(320).default(""),
      ogImage: urlOrEmpty.default(""),
    })
    .default({ ogTitle: "", ogDescription: "", ogImage: "" }),
});
export type PostInput = z.infer<typeof postInputSchema>;

export const postStatusSchema = z.object({
  action: z.enum(["publish", "schedule", "unpublish", "archive", "restore"]),
  scheduledAt: z.string().datetime({ offset: true }).optional(),
});
export type PostStatusAction = z.infer<typeof postStatusSchema>["action"];

export const postListQuerySchema = z.object({
  q: z.string().trim().max(120).default(""),
  status: z.enum(["", "draft", "scheduled", "published", "archived"]).default(""),
  categoryId: z.string().trim().max(24).default(""),
  authorId: z.string().trim().max(24).default(""),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(5).max(100).default(20),
});
export type PostListQuery = z.infer<typeof postListQuerySchema>;

/* Media */
export const mediaUpdateSchema = z.object({
  title: z.string().trim().max(200).optional(),
  alt: z.string().trim().max(500).optional(),
});

/* Settings */
export const seoSettingsSchema = z.object({
  blogTitleSuffix: z.string().trim().max(60).default(""),
  blogDefaultDescription: z.string().trim().max(320).default(""),
  defaultOgImage: urlOrEmpty.default(""),
  twitterHandle: z
    .string()
    .trim()
    .max(30)
    .regex(/^@?[A-Za-z0-9_]*$/, "Handle may contain letters, numbers and underscores.")
    .transform((v) => v.replace(/^@/, ""))
    .default(""),
});

/* Audit */
export const auditQuerySchema = z.object({
  action: z.string().trim().max(60).default(""),
  actor: z.string().trim().max(120).default(""),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(10).max(100).default(30),
});
