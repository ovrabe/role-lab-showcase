import { describe, expect, it } from "vitest";
import { welcomeLabel } from "./welcomeLabels";
import { loadRoles } from "../roles/loadRoles";
import { roleGroups } from "../roles/roleGroups";

describe("welcomeLabel", () => {
  const roles = roleGroups(loadRoles().activeRoles).map((group) => group.role);

  it("gives every role of the app its own short field name", () => {
    const labels = roles.map(welcomeLabel);
    expect(new Set(labels).size).toBe(labels.length);
    // Every real role is listed: falling back to the job title would show a different kind of chip.
    for (const role of roles) expect(welcomeLabel(role), role.roleId).not.toBe(role.title);
  });

  it("falls back to the title of a role it does not know", () => {
    expect(welcomeLabel({ ...roles[0], roleId: "new-role", title: "Nová role" })).toBe("Nová role");
  });
});
