import { describe, expect, it } from "vitest";

import { currentTaskDateKey, taskDateKey, taskDueState, taskStatusFallbackLabel, taskStatusLabel } from "./shared";

describe("task date helpers", () => {
  it("keeps date-only values on their intended calendar day", () => {
    expect(taskDateKey("2026-07-20T00:00:00.000Z")).toBe("2026-07-20");
    expect(
      currentTaskDateKey(new Date("2026-07-20T23:30:00.000Z")),
    ).toMatch(/^2026-07-2[01]$/);
  });

  it("classifies due dates relative to the local calendar day", () => {
    const now = new Date("2026-07-20T12:00:00.000Z");

    expect(taskDueState("2026-07-19T00:00:00.000Z", now)).toBe("overdue");
    expect(taskDueState("2026-07-20T00:00:00.000Z", now)).toBe("today");
    expect(taskDueState("2026-07-21T00:00:00.000Z", now)).toBe("soon");
    expect(taskDueState(null, now)).toBeNull();
  });
});

describe("task status labels", () => {
  it("uses human-readable stable labels when no UI locale translator is supplied", () => {
    expect(taskStatusFallbackLabel("pending")).toBe("To do");
    expect(taskStatusFallbackLabel("in_progress")).toBe("In progress");
    expect(taskStatusFallbackLabel("completed")).toBe("Done");
    expect(taskStatusFallbackLabel("canceled")).toBe("Canceled");
    expect(taskStatusFallbackLabel("unexpected_status")).toBe("Unknown status");
  });

  it("resolves built-in statuses through the active locale catalog", () => {
    const english = {
      pending: "To do",
      in_progress: "In progress",
      completed: "Done",
      canceled: "Canceled",
    } as const;
    const ukrainian = {
      pending: "До виконання",
      in_progress: "У процесі",
      completed: "Виконано",
      canceled: "Скасовано",
    } as const;
    for (const status of Object.keys(english) as (keyof typeof english)[]) {
      expect(taskStatusLabel(status, (key) => english[key])).toBe(english[status]);
      expect(taskStatusLabel(status, (key) => ukrainian[key])).toBe(ukrainian[status]);
    }
  });
});
