import seedSubmissions from "@/mocks/submissions/submissions.json";
import type { Submission } from "@/types/domain";
import { delay } from "@/lib/mock-delay";

let submissions = seedSubmissions as Submission[];

export const SubmissionService = {
  async list() {
    await delay();
    return submissions;
  },
  async getById(id: string) {
    await delay();
    return submissions.find((submission) => submission.id === id) ?? null;
  },
  async create(payload: Omit<Submission, "id" | "submittedAt">) {
    await delay();
    const submission: Submission = {
      ...payload,
      id: `sub-${Date.now()}`,
      submittedAt: new Date().toISOString(),
    };
    submissions = [submission, ...submissions];
    return submission;
  },
};
