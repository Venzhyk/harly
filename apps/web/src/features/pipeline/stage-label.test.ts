import { describe, expect, it } from "vitest";

import { applicationStatusLabel, stageLabel } from "./stage-label";

describe("pipeline labels", () => {
  it("resolves every built-in stage and application status through the active locale", () => {
    const stages = ["applied", "screening", "interview", "offer", "hired", "rejected"];
    const statuses = ["active", "hired", "rejected", "withdrawn"] as const;
    const english = (key: string) => `en:${key}`;
    const ukrainian = (key: string) => `uk:${key}`;

    for (const stage of stages) {
      expect(stageLabel(stage, english)).toBe(`en:${stage}`);
      expect(stageLabel(stage, ukrainian)).toBe(`uk:${stage}`);
    }
    for (const status of statuses) {
      expect(applicationStatusLabel(status, english)).toBe(`en:${status}`);
      expect(applicationStatusLabel(status, ukrainian)).toBe(`uk:${status}`);
    }
  });

  it("preserves workspace-authored stage names in both locales", () => {
    const customName = "Technical deep dive";
    expect(stageLabel(customName, (key) => `en:${key}`)).toBe(customName);
    expect(stageLabel(customName, (key) => `uk:${key}`)).toBe(customName);
  });
});
