import { emailTranslator, resolveEmailLocale } from "@harly/emails";

export type NativeNoticeEvent = "completed" | "receipt" | "voided" | "expired" | "declined" | "reminder_sent";

export type NativeNoticePayload = {
  event: NativeNoticeEvent;
  audience: "signer" | "sender";
  recipientEmail: string;
  recipientLocale?: string | null;
  recipientName?: string;
  documentName: string;
  actorName?: string;
  reason?: string | null;
  signedBefore?: Array<{ name: string; signedAt: string | null }>;
  signerCount?: number;
  signedCount?: number;
  attachments?: Array<{ key: string; filename: string; contentType: string }>;
  hasToken?: boolean;
  documentUrl?: string;
};

export type NativeNoticeContent = {
  subject: string;
  heading: string;
  paragraphs: string[];
  rows: Array<{ label: string; value: string }>;
  cta?: { label: string };
  footnote?: string;
};

/** Freeze a recipient-owned locale into a durable payload; never replace an existing retry snapshot. */
export function snapshotRecipientLocale<T extends { recipientLocale?: string | null }>(payload: T, storedPreference?: string | null): Omit<T, "recipientLocale"> & { recipientLocale: string } {
  return { ...payload, recipientLocale: resolveEmailLocale(payload.recipientLocale ?? storedPreference) };
}

export function formatNoticeDate(value: string | Date | null | undefined, locale?: string | null) {
  if (!value) return "";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  return `${new Intl.DateTimeFormat(resolveEmailLocale(locale), { dateStyle: "long", timeStyle: "short", timeZone: "UTC" }).format(date)} UTC`;
}

export function buildNativeNotice(payload: NativeNoticePayload, companyName: string): NativeNoticeContent {
  const locale = resolveEmailLocale(payload.recipientLocale);
  const t = emailTranslator(locale) as unknown as (key: string, values?: Record<string, string | number>) => string;
  const scope = `nativeSignatureNotice.events.${payload.event}.${payload.audience}`;
  const values = {
    doc: payload.documentName,
    company: companyName,
    actor: payload.actorName ?? (locale === "uk" ? "Підписант" : "A signer"),
    reason: payload.reason ?? "",
    names: (payload.signedBefore ?? []).map((entry) => entry.name).join(", "),
    remaining: Math.max(0, (payload.signerCount ?? 0) - (payload.signedCount ?? 0)),
  };
  const paragraphs = [t(`${scope}.body`, values)];
  if (payload.event === "receipt") paragraphs.push(t(`${scope}.copy`));
  if (payload.event === "voided" && payload.reason) paragraphs.push(t(`${scope}.reason`, values));
  if (payload.event === "voided") paragraphs.push(t(`${scope}.contact`));
  if (payload.event === "declined") paragraphs.push(payload.reason ? t(`${scope}.reason`, values) : t(`${scope}.noReason`));
  const signedBefore = payload.signedBefore ?? [];
  if (signedBefore.length && (payload.event === "voided" || (payload.event === "expired" && payload.audience === "sender") || payload.event === "declined")) {
    paragraphs.push(t("nativeSignatureNotice.signedLine", { names: signedBefore.map((entry) => entry.name).join(", ") }));
  }
  const cta = payload.event === "receipt" && payload.hasToken
    ? { label: t(`${scope}.cta`) }
    : payload.event === "declined" && payload.documentUrl
      ? { label: t("nativeSignatureNotice.openDocument") }
      : undefined;
  return {
    subject: t(`${scope}.subject`, values),
    heading: t(`${scope}.heading`, values),
    paragraphs,
    rows: [{ label: t("nativeSignatureNotice.documentLabel"), value: payload.documentName }],
    ...(cta ? { cta } : {}),
    ...(payload.event === "completed" ? { footnote: t("nativeSignatureNotice.certificateFootnote") } : {}),
  };
}
