import { describe, expect, it } from "vitest";

import en from "../../../../messages/en.json";
import uk from "../../../../messages/uk.json";
import { MCP_SCOPES } from "../types";
import { describeScopes } from "./scope-labels";
import {
  CONSENT_BLOCK_MESSAGE_KEYS,
  requestErrorMessageKey,
  requestReasonMessageKey,
} from "./consent-message-keys";

function valueAt(message: Record<string, unknown>, key: string): string {
  let value: unknown = message;
  for (const part of key.split(".")) {
    value = (value as Record<string, unknown>)[part];
  }
  if (typeof value !== "string") throw new Error(`Missing message: ${key}`);
  return value;
}

function placeholders(value: string): string[] {
  return [...value.matchAll(/\{([A-Za-z][A-Za-z0-9_]*)\}/g)]
    .map((match) => match[1]!)
    .sort();
}

describe("OAuth consent message keys", () => {
  it("maps each recognized request failure and falls back for unknown protocol values", () => {
    const reasons = [
      "client_id_missing", "client_unknown", "client_expired", "client_blocked",
      "client_metadata_unverifiable", "redirect_uri_missing", "redirect_uri_mismatch",
    ];
    for (const reason of reasons) {
      expect(requestReasonMessageKey(reason)).toBe(`request.${reason}`);
      expect(valueAt(uk.oauthConsent, `request.${reason}`)).not.toBe(valueAt(en.oauthConsent, `request.${reason}`));
    }
    expect(requestReasonMessageKey("untrusted_reason")).toBeUndefined();
    expect(requestErrorMessageKey("invalid_client")).toBe("request.invalid_client");
    expect(requestErrorMessageKey("invalid_request")).toBe("request.invalid_request");
    expect(requestErrorMessageKey("server_error_code")).toBeUndefined();
  });

  it("covers each consent gate and all requested scope labels in both canonical catalogs", () => {
    for (const key of [
      "app.known", "app.unverified", "app.returns", "app.allow", "app.signed_in",
      "app.unverified_warning", "app.unverified_write_warning", "action.deny",
      "action.allow", "action.security", "action.password",
    ]) {
      expect(valueAt(uk.oauthConsent, key)).not.toBe(valueAt(en.oauthConsent, key));
    }
    const blockKeys = Object.values(CONSENT_BLOCK_MESSAGE_KEYS).flatMap(({ title, body }) => [title, body]);
    for (const key of blockKeys) {
      expect(valueAt(uk.oauthConsent, key)).not.toBe(valueAt(en.oauthConsent, key));
    }

    const described = describeScopes(MCP_SCOPES);
    expect(described).toHaveLength(MCP_SCOPES.length);
    for (const item of described) {
      expect(valueAt(uk.oauthConsent, item.labelKey)).not.toBe(valueAt(en.oauthConsent, item.labelKey));
      expect(valueAt(uk.oauthConsent, item.descriptionKey)).not.toBe(valueAt(en.oauthConsent, item.descriptionKey));
    }
  });

  it("keeps OAuth interpolation placeholders while preserving supplied synthetic identities", () => {
    const cases = [
      ["app.allow", { client: "Demo Connector", workspace: "Example Hiring" }],
      ["app.signed_in", { email: "tester@example.invalid" }],
      ["app.returns", { host: "connector.example.invalid" }],
      ["data_warning", { client: "Demo Connector" }],
    ] as const;
    for (const [key, values] of cases) {
      const english = valueAt(en.oauthConsent, key);
      const ukrainian = valueAt(uk.oauthConsent, key);
      expect(placeholders(ukrainian)).toEqual(placeholders(english));
      let rendered = ukrainian;
      for (const [name, value] of Object.entries(values)) {
        rendered = rendered.replace(`{${name}}`, value);
        expect(rendered).toContain(value);
      }
      expect(rendered).not.toContain("{");
    }
  });
});
