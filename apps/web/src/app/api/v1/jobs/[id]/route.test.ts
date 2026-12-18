import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@harly/api";

const mocks = vi.hoisted(() => ({
  authenticate: vi.fn(),
  get: vi.fn(),
  update: vi.fn(),
  requireScope: vi.fn(),
  requireOperation: vi.fn(),
}));

vi.mock("@/features/jobs/service", () => ({
  deleteJobForApi: vi.fn(),
  getJobForApi: mocks.get,
  serializeJob: (job: Record<string, unknown>) => job,
  serializeJobForKey: (job: Record<string, unknown>) => job,
  updateJobForApi: mocks.update,
}));
vi.mock("@/server/api/auth", () => ({
  authenticateApiKey: mocks.authenticate,
  getRequestRateLimit: () => null,
  requireOperation: mocks.requireOperation,
  requireScope: mocks.requireScope,
}));
vi.mock("@/features/workspaces/actor-access", () => ({ actorCanAccess: vi.fn(async () => true) }));
vi.mock("@/server/api/idempotency", () => ({
  releaseIdempotencyReservation: vi.fn(async () => undefined),
  reserveIdempotencyKey: vi.fn(),
}));

import { PATCH } from "./route";

const auth = {
  workspaceId: "ws-1",
  keyId: "key-1",
  type: "secret" as const,
  scopes: ["jobs:write"],
  access: { scope: { departments: [], regions: [], jobAccess: "all" } },
};
const JOB_ID = "11111111-1111-4111-8111-111111111111";

async function patchVisibility(visibility: "public" | "internal") {
  return PATCH(
    new Request(`https://harly.test/api/v1/jobs/${JOB_ID}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visibility }),
    }),
    { params: Promise.resolve({ id: JOB_ID }) },
  );
}

describe("PATCH /api/v1/jobs/{id} visibility authorization", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.authenticate.mockResolvedValue(auth);
    mocks.get.mockResolvedValue({ visibility: "internal" });
    mocks.update.mockResolvedValue({ id: JOB_ID, visibility: "public" });
  });

  it("requires jobs:publish to make an internal job public", async () => {
    const response = await patchVisibility("public");

    expect(response.status).toBe(200);
    expect(mocks.get).toHaveBeenCalledWith({ workspaceId: "ws-1", jobId: JOB_ID });
    expect(mocks.requireScope).toHaveBeenCalledWith(auth, "jobs:publish");
    expect(mocks.requireOperation).toHaveBeenCalledWith(auth, "job.publish");
    expect(mocks.update).toHaveBeenCalled();
  });

  it("allows an editor to make a public job internal without publish permission", async () => {
    mocks.get.mockResolvedValue({ visibility: "public" });

    const response = await patchVisibility("internal");

    expect(response.status).toBe(200);
    expect(mocks.requireScope).not.toHaveBeenCalledWith(auth, "jobs:publish");
    expect(mocks.update).toHaveBeenCalled();
  });

  it("does not update the job when the key creator lacks publish permission", async () => {
    mocks.requireOperation.mockImplementation((_auth, operation) => {
      if (operation === "job.publish") throw ApiError.forbidden("Missing publish permission.");
    });

    const response = await patchVisibility("public");

    expect(response.status).toBe(403);
    expect(mocks.update).not.toHaveBeenCalled();
  });
});
