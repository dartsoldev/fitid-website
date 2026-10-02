import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ALL_PERMISSIONS, resolvePermissions, SYSTEM_ROLES } from "../src/lib/admin/permissions";

describe("resolvePermissions", () => {
  it("gives SUPER_ADMIN everything and ignores denials", () => {
    const set = resolvePermissions({ roleKey: "SUPER_ADMIN", rolePermissions: [], denials: ["blog.publish"] });
    assert.equal(set.size, ALL_PERMISSIONS.length);
    assert.equal(set.has("blog.publish"), true);
  });

  it("applies grants and denials on top of the role", () => {
    const editor = SYSTEM_ROLES.find((r) => r.key === "EDITOR")!;
    const set = resolvePermissions({
      roleKey: "EDITOR",
      rolePermissions: editor.permissions,
      grants: ["blog.publish", "not.a.permission"],
      denials: ["blog.create"],
    });
    assert.equal(set.has("blog.publish"), true);
    assert.equal(set.has("blog.create"), false);
    assert.equal(set.has("team.invite"), false);
    assert.equal(set.has("not.a.permission" as never), false);
  });

  it("EDITOR cannot publish, MANAGER can, neither manages the team", () => {
    const perms = (key: string) => SYSTEM_ROLES.find((r) => r.key === key)!.permissions;
    assert.equal(perms("EDITOR").includes("blog.publish"), false);
    assert.equal(perms("MANAGER").includes("blog.publish"), true);
    assert.equal(perms("MANAGER").includes("team.edit"), false);
    assert.equal(perms("MANAGER").includes("team.invite"), false);
    assert.equal(perms("ADMIN").includes("team.invite"), true);
  });
});
