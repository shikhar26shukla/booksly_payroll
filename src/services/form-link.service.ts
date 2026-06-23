import { apiFetch } from "@/lib/api-client";
import type { FormLink } from "@/types/domain";

export const FormLinkService = {
  async list(formId?: string) {
    return apiFetch<FormLink[]>("/api/form-links", {
      params: formId ? { formId } : undefined,
    });
  },
  async getBySlug(slug: string): Promise<import("@/types/domain").FormLinkWithForm | null> {
    try {
      return await apiFetch<import("@/types/domain").FormLinkWithForm>(`/api/form-links/${slug}`);
    } catch (error) {
      if (error instanceof Error && /not found|404/i.test(error.message)) {
        return null;
      }
      throw error;
    }
  },
  async create(payload: {
    formId: string;
    clientId: string;
    clientName: string;
    periodMonth: string;
    label?: string;
    slug?: string;
  }) {
    return apiFetch<FormLink>("/api/form-links", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};
