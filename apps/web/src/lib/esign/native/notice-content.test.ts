import { describe, expect, it } from "vitest";

import { buildNativeNotice, formatNoticeDate, snapshotRecipientLocale } from "./notice-content";

describe("buildNativeNotice", () => {
  it("says earlier signatures are kept but do not carry over when voided", () => {
    const notice = buildNativeNotice({ event: "voided", audience: "signer", recipientEmail: "a@b.test", documentName: "Offer.pdf", actorName: "Sam", signedBefore: [{ name: "Ana", signedAt: null }] }, "Acme");
    expect(notice.paragraphs.join(" ")).toContain("Ana");
    expect(notice.paragraphs.join(" ")).toContain("kept in the audit record");
    expect(notice.paragraphs.join(" ")).toContain("sign again");
  });
  it("includes the decline reason for the sender", () => {
    const notice = buildNativeNotice({ event: "declined", audience: "sender", recipientEmail: "s@b.test", documentName: "Offer.pdf", actorName: "Ana", reason: "Salary" }, "Acme");
    expect(notice.subject).toContain("Ana declined");
    expect(notice.paragraphs.join(" ")).toContain("Salary");
  });
  it("counts remaining signers in the receipt", () => {
    const notice = buildNativeNotice({ event: "receipt", audience: "signer", recipientEmail: "a@b.test", documentName: "X.pdf", signerCount: 3, signedCount: 1 }, "Acme");
    expect(notice.paragraphs[0]).toContain("2 more people");
  });
  it("formats dates readably in UTC", () => {
    expect(formatNoticeDate("2026-11-14T15:30:00.000Z")).toBe("November 14, 2026 at 3:30 PM UTC");
    expect(formatNoticeDate("2026-11-14T15:30:00.000Z", "uk")).toBe(`${new Intl.DateTimeFormat("uk", { dateStyle: "long", timeStyle: "short", timeZone: "UTC" }).format(new Date("2026-11-14T15:30:00.000Z"))} UTC`);
    expect(formatNoticeDate("2026-11-14T15:30:00.000Z", "unknown")).toBe(formatNoticeDate("2026-11-14T15:30:00.000Z", "en"));
  });
  it("localizes native notices using the recipient snapshot and preserves English fallback", () => {
    const payload = { event: "expired" as const, audience: "signer" as const, recipientEmail: "a@b.test", recipientLocale: "uk", documentName: "Offer.pdf" };
    expect(buildNativeNotice(payload, "Acme").heading).toBe("Строк дії посилання минув");
    expect(buildNativeNotice({ ...payload, recipientLocale: null }, "Acme").heading).toBe("Your signing link expired");
  });
  it("has catalog-backed copy for every event and recipient audience", () => {
    for (const event of ["completed", "receipt", "voided", "expired", "declined", "reminder_sent"] as const) {
      for (const audience of ["signer", "sender"] as const) {
        const notice = buildNativeNotice({ event, audience, recipientEmail: "a@b.test", recipientLocale: "uk", documentName: "Offer.pdf" }, "Acme");
        expect(notice.subject).not.toContain("nativeSignatureNotice");
        expect(notice.heading).not.toBe("");
        expect(notice.paragraphs.length).toBeGreaterThan(0);
      }
    }
  });
  it("keeps the queued recipient locale when a retry sees a changed preference", () => {
    const queued = snapshotRecipientLocale({ event: "expired" as const, recipientLocale: null }, "uk");
    const retry = snapshotRecipientLocale(queued, "de");
    expect(retry.recipientLocale).toBe("uk");
    expect(buildNativeNotice({ ...retry, audience: "signer", recipientEmail: "a@b.test", documentName: "Offer.pdf" }, "Acme").heading).toBe("Строк дії посилання минув");
  });
});
