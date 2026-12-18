import { describe, expect, it, vi } from "vitest";

vi.hoisted(() => {
  process.env.HARLY_URL ??= "http://localhost:3000";
});
vi.mock("server-only", () => ({}));

import {
  CATEGORY_ORDER,
  INTEGRATIONS,
  integrationCategoryLabel,
  integrationDescription,
  integrationDetail,
} from "./integrations-registry";

describe("integration registry labels", () => {
  it("resolves every built-in category and integration copy through the active locale", () => {
    const english = (key: string) => `en:${key}`;
    const ukrainian = (key: string) => `uk:${key}`;
    for (const category of CATEGORY_ORDER) {
      expect(integrationCategoryLabel(category, english)).toBe(`en:categories.${category}`);
      expect(integrationCategoryLabel(category, ukrainian)).toBe(`uk:categories.${category}`);
    }
    for (const integration of INTEGRATIONS) {
      expect(integrationDescription(integration.slug, english)).toBe(
        `en:entries.${integration.slug}.description`,
      );
      expect(integrationDescription(integration.slug, ukrainian)).toBe(
        `uk:entries.${integration.slug}.description`,
      );
      expect(integrationDetail(integration.slug, english)).toBe(
        `en:entries.${integration.slug}.detail`,
      );
      expect(integrationDetail(integration.slug, ukrainian)).toBe(
        `uk:entries.${integration.slug}.detail`,
      );
    }
  });
});
