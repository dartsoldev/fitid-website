/**
 * One-off: replaces the old brand name in saved content (blog posts,
 * categories, tags, SEO settings). Slugs and URLs are left alone.
 *
 *   npm run rename:brand            # dry run, only counts
 *   npm run rename:brand -- --apply # writes the changes
 */
import { loadEnv } from "./env";

loadEnv();

const SKIP_KEYS = new Set(["_id", "slug", "canonicalUrl", "featuredImage", "ogImage", "url", "key"]);

function fix(text: string): string {
  // Old names, in order: FitID (first), Tryonist (second), now Tryonclick.
  return text
    .replace(/fitid\.app|tryonist\.com/g, "tryonclick.com")
    .replace(/FitID|Tryonist/g, "Tryonclick");
}

/** Returns a $set map of dotted paths whose string value changes. */
function collect(value: unknown, path: string, out: Record<string, string>): void {
  if (typeof value === "string") {
    const next = fix(value);
    if (next !== value) out[path] = next;
  } else if (Array.isArray(value)) {
    value.forEach((item, i) => collect(item, `${path}.${i}`, out));
  } else if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    for (const [key, child] of Object.entries(value)) {
      if (SKIP_KEYS.has(key)) continue;
      collect(child, path ? `${path}.${key}` : key, out);
    }
  }
}

async function main() {
  const apply = process.argv.includes("--apply");
  const { getDb, collections } = await import("../src/lib/db/mongo");
  const db = await getDb();
  const names = [collections.blogPosts, collections.blogCategories, collections.blogTags, collections.seoSettings];

  for (const name of names) {
    let docs = 0;
    let fields = 0;
    for await (const doc of db.collection(name).find({})) {
      const set: Record<string, string> = {};
      collect(doc, "", set);
      const count = Object.keys(set).length;
      if (!count) continue;
      docs++;
      fields += count;
      if (apply) await db.collection(name).updateOne({ _id: doc._id }, { $set: set });
    }
    console.log(`[rename] ${name}: ${docs} documents, ${fields} fields ${apply ? "updated" : "would change"}`);
  }
  if (!apply) console.log("[rename] dry run only. Add -- --apply to write.");
  process.exit(0);
}

main().catch((error) => {
  console.error("[rename] failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
