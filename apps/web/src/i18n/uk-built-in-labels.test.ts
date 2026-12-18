import { describe, expect, it } from "vitest";

import english from "../../messages/en.json";
import ukrainian from "../../messages/uk.json";

describe("Ukrainian built-in labels", () => {
  it("translates shared pipeline, status, interview, and DSAR labels", () => {
    expect(ukrainian.labels.pipeline.stages.applied).toBe("Відгук надіслано");
    expect(ukrainian.labels.pipeline.stages.screening).not.toBe(english.labels.pipeline.stages.screening);
    expect(ukrainian.ui.statusBadge.withdrawn).not.toBe(english.ui.statusBadge.withdrawn);
    expect(ukrainian.features.candidates.scheduleDialog.types.technical).not.toBe(english.features.candidates.scheduleDialog.types.technical);
    expect(ukrainian.features.candidates.scheduleDialog.modes.video).not.toBe(english.features.candidates.scheduleDialog.modes.video);
    expect(ukrainian.labels.workspaces.dsar.status.blocked).not.toBe(english.labels.workspaces.dsar.status.blocked);
    expect(ukrainian.labels.workspaces.dsar.type.erasure).not.toBe(english.labels.workspaces.dsar.type.erasure);
  });

  it("translates portal authentication labels and availability reasons", () => {
    expect(ukrainian.features.workspaces.portalAuthMethodsSection.methods.accessCode.title).not.toBe(english.features.workspaces.portalAuthMethodsSection.methods.accessCode.title);
    expect(ukrainian.features.workspaces.portalAuthMethodsSection.unmet.google).not.toBe(english.features.workspaces.portalAuthMethodsSection.unmet.google);
    expect(ukrainian.labels.portal.authMethods.noUsableMethod).not.toBe(english.labels.portal.authMethods.noUsableMethod);
  });
});
