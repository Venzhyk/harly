import type { AuthorizePageReason } from "./authorize";
import type { ConsentBlock } from "./consent";

export const REQUEST_REASON_KEYS = {
  client_id_missing: "request.client_id_missing",
  client_unknown: "request.client_unknown",
  client_expired: "request.client_expired",
  client_blocked: "request.client_blocked",
  client_metadata_unverifiable: "request.client_metadata_unverifiable",
  redirect_uri_missing: "request.redirect_uri_missing",
  redirect_uri_mismatch: "request.redirect_uri_mismatch",
} as const satisfies Record<AuthorizePageReason, `request.${string}`>;

export const REQUEST_ERROR_KEYS = {
  invalid_client: "request.invalid_client",
  invalid_request: "request.invalid_request",
} as const satisfies Record<"invalid_client" | "invalid_request", `request.${string}`>;

export type RequestReasonMessageKey = (typeof REQUEST_REASON_KEYS)[keyof typeof REQUEST_REASON_KEYS];
export type RequestErrorMessageKey = (typeof REQUEST_ERROR_KEYS)[keyof typeof REQUEST_ERROR_KEYS];

export function requestReasonMessageKey(reason: string): RequestReasonMessageKey | undefined {
  return Object.hasOwn(REQUEST_REASON_KEYS, reason)
    ? REQUEST_REASON_KEYS[reason as AuthorizePageReason]
    : undefined;
}

export function requestErrorMessageKey(error: string): RequestErrorMessageKey | undefined {
  return Object.hasOwn(REQUEST_ERROR_KEYS, error)
    ? REQUEST_ERROR_KEYS[error as keyof typeof REQUEST_ERROR_KEYS]
    : undefined;
}

export const CONSENT_BLOCK_MESSAGE_KEYS = {
  mcp_disabled: { title: "block.mcp_disabled.title", body: "block.mcp_disabled.body" },
  no_permission: { title: "block.no_permission.title", body: "block.no_permission.body" },
  client_not_allowed: { title: "block.client_not_allowed.title", body: "block.client_not_allowed.body" },
  ip_blocked: { title: "block.ip_blocked.title", body: "block.ip_blocked.body" },
  domain_blocked: { title: "block.domain_blocked.title", body: "block.domain_blocked.body" },
  needs_2fa: { title: "block.needs_2fa.title", body: "block.needs_2fa.body" },
  needs_passkey: { title: "block.needs_passkey.title", body: "block.needs_passkey.body" },
  must_change_password: { title: "block.must_change_password.title", body: "block.must_change_password.body" },
} as const satisfies Record<ConsentBlock["reason"], { title: `block.${string}.title`; body: `block.${string}.body` }>;
