import { MCP_SCOPES, type McpScope } from "../types";

export type McpScopeInfo = {
  access: "read" | "write";
};

export type ScopeLabelKey = `scope.${McpScope}.label`;
export type ScopeDescriptionKey = `scope.${McpScope}.description`;

export type DescribedScope = {
  scope: McpScope;
  access: McpScopeInfo["access"];
  labelKey: ScopeLabelKey;
  descriptionKey: ScopeDescriptionKey;
};

export const MCP_SCOPE_INFO: Record<McpScope, McpScopeInfo> = {
  "candidates:read": { access: "read" }, "candidates:write": { access: "write" },
  "jobs:read": { access: "read" }, "jobs:write": { access: "write" },
  "messages:read": { access: "read" }, "messages:send": { access: "write" },
  "interviews:read": { access: "read" }, "interviews:write": { access: "write" },
  "offers:read": { access: "read" }, "offers:write": { access: "write" },
  "documents:read": { access: "read" }, "documents:write": { access: "write" },
  "tasks:read": { access: "read" }, "tasks:write": { access: "write" },
  "reports:read": { access: "read" }, "automations:read": { access: "read" },
  "automations:write": { access: "write" }, "settings:read": { access: "read" },
  "settings:write": { access: "write" },
};

export function describeScopes(scopes: readonly McpScope[]): DescribedScope[] {
  return MCP_SCOPES.filter((s) => scopes.includes(s)).map((scope) => ({
    scope,
    ...MCP_SCOPE_INFO[scope],
    labelKey: `scope.${scope}.label` as ScopeLabelKey,
    descriptionKey: `scope.${scope}.description` as ScopeDescriptionKey,
  }));
}

/**
 * Dynamic client registration lets anyone register an app under any display
 * name. An app Harly does not recognize that requests write access therefore
 * gets an extra, explicit warning on the consent page.
 */
export function needsUnverifiedWriteWarning(
  known: boolean,
  scopes: readonly McpScope[],
): boolean {
  return !known && scopes.some((scope) => MCP_SCOPE_INFO[scope].access === "write");
}
