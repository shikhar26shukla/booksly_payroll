import { apiFetch } from "@/lib/api-client";
import type { CorrectionNote } from "@/types/domain";

export const CorrectionService = {
  async list(submissionId: string) {
    return apiFetch<CorrectionNote[]>(`/api/submissions/${submissionId}/corrections`);
  },
  async create(
    submissionId: string,
    payload: Omit<CorrectionNote, "id" | "submissionId" | "createdAt">,
  ) {
    return apiFetch<CorrectionNote>(`/api/submissions/${submissionId}/corrections`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};
