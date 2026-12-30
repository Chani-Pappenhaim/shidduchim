import { beforeEach, describe, expect, it, vi } from "vitest";

const service = vi.hoisted(() => ({ createCandidate: vi.fn(), updateCandidate: vi.fn(), deleteCandidate: vi.fn() }));
const files = vi.hoisted(() => ({ uploadCandidateFile: vi.fn(), assertPhotoRoom: vi.fn(), validateFile: vi.fn(), InvalidFileError: class extends Error {} }));

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/server/auth/session", () => ({ requireMatchmakerId: async () => "m1" }));
vi.mock("@/server/services/candidate-service", () => service);
vi.mock("@/server/services/candidate-file-service", () => files);

import { saveCandidateAction } from "./candidates";

function card(extra: Record<string, string> = {}, resume?: File) {
  const data = new FormData();
  const fields = { side: "MALE", firstName: "דוד", lastName: "לוי", birthKind: "AGE", ...extra };
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  if (resume) data.set("resume", resume);
  return data;
}

const resume = () => new File(["content"], "resume.pdf", { type: "application/pdf" });

describe("saving a candidate card", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
    service.createCandidate.mockResolvedValue({ id: "c1" });
    service.updateCandidate.mockResolvedValue({ id: "c1" });
  });

  it("opens the card once everything was saved", async () => {
    await expect(saveCandidateAction({}, card({}, resume()))).rejects.toMatchObject({ digest: expect.stringContaining("/candidates/c1") });
  });

  it("says the details were saved when only a file failed", async () => {
    files.uploadCandidateFile.mockRejectedValue(new Error("storage is down"));
    const state = await saveCandidateAction({}, card({}, resume()));
    expect(state.error).toContain("הפרטים נשמרו");
    expect(state.error).toContain("resume.pdf");
    expect(state.values).toMatchObject({ firstName: "דוד", candidateId: "c1" });
  });

  it("updates the same card on another try instead of creating a second one", async () => {
    files.uploadCandidateFile.mockRejectedValueOnce(new Error("storage is down"));
    const { values } = await saveCandidateAction({}, card({}, resume()));
    await expect(saveCandidateAction({}, card({ candidateId: values!.candidateId }, resume()))).rejects.toMatchObject({ digest: expect.stringContaining("NEXT_REDIRECT") });
    expect(service.createCandidate).toHaveBeenCalledTimes(1);
    expect(service.updateCandidate).toHaveBeenCalledWith("m1", "c1", expect.anything());
  });
});
