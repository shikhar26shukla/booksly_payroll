import { apiFetch, isMockMode } from "@/lib/api-client";
import { delay } from "@/lib/mock-delay";
import type { User } from "@/types/domain";

const mockUsers: User[] = [
  {
    id: "user-1",
    name: "Accsol Admin",
    email: "admin@accsol.com",
    role: "admin",
    team: "Accsol",
    active: true,
  },
];

export const AuthService = {
  async login(email: string, password: string) {
    if (!isMockMode()) {
      const result = await apiFetch<{ user: User; accessToken: string }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      return result;
    }
    await delay();
    if (!email || !password) {
      throw new Error("Email and password are required.");
    }
    return {
      accessToken: "mock-access-token",
      user: mockUsers[0],
    };
  },
  async getSession() {
    if (!isMockMode()) {
      try {
        return await apiFetch<{ user: User; accessToken: string }>("/api/auth/login");
      } catch {
        return null;
      }
    }
    return null;
  },
  async logout() {
    if (!isMockMode()) {
      await apiFetch("/api/auth/login", { method: "DELETE" });
    }
  },
  async requestPasswordReset(email: string) {
    await delay();
    return { ok: Boolean(email) };
  },
  async resetPassword() {
    await delay();
    return { ok: true };
  },
};
