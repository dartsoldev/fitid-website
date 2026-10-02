/**
 * Seeds categories and the initial articles. Idempotent (skips existing slugs).
 *
 *   npm run seed:content
 *
 * Reads MONGODB_URI from .env.local / the environment; without it, uses the
 * embedded development database (same as `npm run dev`).
 */
import { loadEnv } from "./env";

loadEnv();

async function main() {
  const { seedContent } = await import("../src/lib/admin/seed/seed");
  const summary = await seedContent();
  console.log(`[seed] categories created: ${summary.categoriesCreated}`);
  console.log(`[seed] posts created: ${summary.postsCreated}, skipped (already exist): ${summary.postsSkipped}`);
  process.exit(0);
}

main().catch((error) => {
  console.error("[seed] failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
