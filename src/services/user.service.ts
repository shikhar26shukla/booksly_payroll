import usersData from "@/mocks/users/users.json";
import type { User } from "@/types/domain";
import { delay } from "@/lib/mock-delay";

const users = usersData as User[];

export const UserService = {
  async list() {
    await delay();
    return users;
  },
  async getById(id: string) {
    await delay();
    return users.find((user) => user.id === id) ?? null;
  },
  async getCurrentUser() {
    await delay();
    return users[1];
  },
};
