"use client";

import { setAccessToken } from "@/lib/auth-token";
import { create } from "zustand";
import type { User } from "@/types/domain";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  hydrated: boolean;
  setSession: (session: { user: User; accessToken: string }) => void;
  setHydrated: (hydrated: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  hydrated: false,
  setSession: ({ user, accessToken }) => {
    setAccessToken(accessToken);
    set({ user, accessToken });
  },
  setHydrated: (hydrated) => set({ hydrated }),
  logout: () => {
    setAccessToken(null);
    set({ user: null, accessToken: null });
  },
}));
