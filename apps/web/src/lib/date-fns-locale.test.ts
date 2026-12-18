import { describe, expect, it } from "vitest";
import { dateFnsLocale } from "./date-fns-locale";

describe("dateFnsLocale", () => {
  it("uses Ukrainian date formatting for the Ukrainian app locale", () => {
    expect(dateFnsLocale("uk").code).toBe("uk");
  });

  it("keeps English as the fallback for unknown locales", () => {
    expect(dateFnsLocale("unknown").code).toBe("en-US");
  });
});
