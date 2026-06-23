import { apiFetch } from "@/lib/api-client";

export const ClientService = {
  async list() {
    const result = await apiFetch<{ names: string[] }>("/api/clients");
    return result.names;
  },
};
