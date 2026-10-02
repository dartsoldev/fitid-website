import "server-only";
import { collections, getDb } from "@/lib/db/mongo";
import { audit } from "../audit";
import { ensureSeoSettings } from "../auth/bootstrap";
import type { CurrentAdmin } from "../auth/current";
import type { SeoSettingsDoc } from "../types";

export interface SeoSettingsView {
  blogTitleSuffix: string;
  blogDefaultDescription: string;
  defaultOgImage: string;
  twitterHandle: string;
  updatedAt: string;
}

export async function getSeoSettings(): Promise<SeoSettingsView> {
  const doc = await ensureSeoSettings();
  return {
    blogTitleSuffix: doc.blogTitleSuffix,
    blogDefaultDescription: doc.blogDefaultDescription,
    defaultOgImage: doc.defaultOgImage,
    twitterHandle: doc.twitterHandle,
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export async function updateSeoSettings(
  input: Omit<SeoSettingsView, "updatedAt">,
  actor: CurrentAdmin,
): Promise<SeoSettingsView> {
  await ensureSeoSettings();
  const db = await getDb();
  const updatedAt = new Date();
  await db
    .collection<SeoSettingsDoc>(collections.seoSettings)
    .updateOne({ _id: "default" }, { $set: { ...input, updatedAt, updatedBy: actor.id } });
  await audit("settings.update", { id: actor.id, email: actor.email }, {
    resourceType: "seo_settings",
    resourceId: "default",
    metadata: { fields: Object.keys(input) },
  });
  return { ...input, updatedAt: updatedAt.toISOString() };
}
