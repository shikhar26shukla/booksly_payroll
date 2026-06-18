"use client";

import { create } from "zustand";
import type { User } from "@/types/domain";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  setSession: (session: { user: User; accessToken: string }) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  setSession: ({ user, accessToken }) => set({ user, accessToken }),
  logout: () => set({ user: null, accessToken: null }),
}));
