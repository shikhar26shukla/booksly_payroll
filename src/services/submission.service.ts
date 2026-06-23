import { apiFetch } from "@/lib/api-client";
import type { Submission, SubmissionFilters } from "@/types/domain";

export const SubmissionService = {
  async list(filters?: SubmissionFilters) {
    return apiFetch<Submission[]>("/api/submissions", {
      params: {
        client: filters?.clientName,
        month: filters?.month,
        from: filters?.from,
        to: filters?.to,
        formLinkId: filters?.formLinkId,
      },
    });
  },
  async getById(id: string) {
    return apiFetch<Submission | null>(`/api/submissions/${id}`);
  },
  async create(payload: Omit<Submission, "id" | "submittedAt" | "correctionCount">) {
    return apiFetch<Submission>("/api/submissions", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async exportExcel(filters?: SubmissionFilters & { submissionId?: string }) {
    const params = new URLSearchParams();
    if (filters?.clientName) params.set("client", filters.clientName);
    if (filters?.month) params.set("month", filters.month);
    if (filters?.from) params.set("from", filters.from);
    if (filters?.to) params.set("to", filters.to);
    if (filters?.submissionId) params.set("submissionId", filters.submissionId);

    const response = await fetch(`/api/export?${params.toString()}`, {
      credentials: "include",
    });
    if (!response.ok) throw new Error("Export failed");
    return response.blob();
  },
};
