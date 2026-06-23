import timesheetV2 from "@/mocks/forms/timesheet-v2.json";
import izzetHaynesMonthlySalary from "@/mocks/forms/izzet-haynes-monthly-salary.json";
import { apiFetch, isMockMode } from "@/lib/api-client";
import { delay } from "@/lib/mock-delay";
import type { FormDefinition } from "@/types/domain";

let forms = [timesheetV2, izzetHaynesMonthlySalary] as FormDefinition[];

export const FormService = {
  async list() {
    if (!isMockMode()) return apiFetch<FormDefinition[]>("/api/forms");
    await delay();
    return forms;
  },
  async getById(id: string) {
    if (!isMockMode()) return apiFetch<FormDefinition | null>(`/api/forms/${id}`);
    await delay();
    return forms.find((form) => form.id === id) ?? null;
  },
  async create(payload: FormDefinition) {
    if (!isMockMode()) {
      return apiFetch<FormDefinition>("/api/forms", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    }
    await delay();
    forms = [...forms, payload];
    return payload;
  },
  async update(id: string, payload: Partial<FormDefinition>) {
    if (!isMockMode()) {
      return apiFetch<FormDefinition | null>(`/api/forms/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
    }
    await delay();
    forms = forms.map((f) => (f.id === id ? { ...f, ...payload } : f));
    return forms.find((f) => f.id === id) ?? null;
  },
};
