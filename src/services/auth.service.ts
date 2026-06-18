import type { User } from "@/types/domain";
import { delay } from "@/lib/mock-delay";

const mockUsers: User[] = [
  {
    id: "user-1",
    name: "Demo Employee",
    email: "demo@example.com",
    role: "employee",
    team: "Operations",
    active: true,
  },
];

export const AuthService = {
  async login(email: string, password: string) {
    await delay();
    if (!email || !password) {
      throw new Error("Email and password are required.");
    }
    return {
      accessToken: "mock-access-token",
      user: mockUsers[0],
    };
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
