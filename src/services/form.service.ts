import timesheetV2 from "@/mocks/forms/timesheet-v2.json";
import siteInspection from "@/mocks/forms/site-inspection.json";
import onboarding from "@/mocks/forms/employee-onboarding.json";
import { delay } from "@/lib/mock-delay";
import type { FormDefinition } from "@/types/domain";

let forms = [timesheetV2, siteInspection, onboarding] as FormDefinition[];

export const FormService = {
  async list() {
    await delay();
    return forms;
  },
  async getById(id: string) {
    await delay();
    return forms.find((form) => form.id === id) ?? null;
  },
  async create(payload: FormDefinition) {
    await delay();
    forms = [...forms, payload];
    return payload;
  },
  async update(id: string, payload: Partial<FormDefinition>) {
    await delay();
    forms = forms.map((f) => (f.id === id ? { ...f, ...payload } : f));
    return forms.find((f) => f.id === id) ?? null;
  },
};
