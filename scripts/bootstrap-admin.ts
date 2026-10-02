/**
 * Creates the first SUPER_ADMIN from ADMIN_BOOTSTRAP_EMAIL / ADMIN_BOOTSTRAP_PASSWORD
 * (only while no admin accounts exist) and ensures system roles.
 *
 *   npm run admin:bootstrap
 *
 * The same logic runs automatically on the first visit to /admin/login, so
 * this script is optional — it is here for CI/ops workflows.
 */
import { loadEnv } from "./env";

loadEnv();

async function main() {
  const { ensureBootstrapAdmin } = await import("../src/lib/admin/auth/bootstrap");
  const result = await ensureBootstrapAdmin();
  switch (result.status) {
    case "created":
      console.log(`[bootstrap] Super admin created for ${result.email}. Remove ADMIN_BOOTSTRAP_* from the environment now.`);
      break;
    case "exists":
      console.log("[bootstrap] Admin accounts already exist; nothing to do.");
      break;
    case "not-configured":
      console.log("[bootstrap] No admins exist and ADMIN_BOOTSTRAP_EMAIL / ADMIN_BOOTSTRAP_PASSWORD are not set.");
      process.exitCode = 1;
      break;
    case "invalid":
      console.error(`[bootstrap] ${result.reason}`);
      process.exitCode = 1;
      break;
  }
  process.exit();
}

main().catch((error) => {
  console.error("[bootstrap] failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
