import { describe, expect, it } from "vitest";
import {
  authErrorKey,
  invitationStatusKey,
  setupClaimErrorKey,
} from "./error-keys";

describe("authErrorKey", () => {
  it("maps known Better Auth codes", () => {
    expect(authErrorKey("INVALID_EMAIL", "generic")).toBe("invalidEmail");
    expect(authErrorKey("INVALID_PASSWORD", "generic")).toBe("invalidPassword");
    expect(authErrorKey("INVALID_EMAIL_OR_PASSWORD", "generic")).toBe("invalidCredentials");
    expect(authErrorKey("PASSWORD_TOO_SHORT", "generic")).toBe("passwordTooShort");
    expect(authErrorKey("USER_ALREADY_EXISTS", "generic")).toBe("accountExists");
    expect(authErrorKey("USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL", "generic")).toBe("accountExists");
    expect(authErrorKey("INVALID_TOKEN", "generic")).toBe("invalidToken");
    expect(authErrorKey("INVALID_CODE", "generic")).toBe("invalidCode");
    expect(authErrorKey("INVALID_BACKUP_CODE", "generic")).toBe("invalidCode");
  });
  it("uses the caller's fallback for unknown and missing codes", () => {
    expect(authErrorKey("DATABASE_FAILURE", "generic")).toBe("generic");
    expect(authErrorKey(undefined, "resetFailed")).toBe("resetFailed");
  });

  it("maps setup HTTP status to localized catalog keys without exposing API text", () => {
    expect(setupClaimErrorKey(429)).toBe("rateLimited");
    for (const status of [400, 401, 403, 500, 503]) {
      expect(setupClaimErrorKey(status)).toBe("failed");
    }
  });

  it("maps invitation statuses and hides unknown protocol values", () => {
    expect(invitationStatusKey("accepted")).toBe("statusAccepted");
    expect(invitationStatusKey("rejected")).toBe("statusRejected");
    expect(invitationStatusKey("canceled")).toBe("statusCanceled");
    expect(invitationStatusKey("pending")).toBe("statusUnknown");
    expect(invitationStatusKey("provider_status_7")).toBe("statusUnknown");
  });
});
