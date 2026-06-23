"use client";

import { AuthService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth-store";
import { useEffect } from "react";

export function AuthBootstrap() {
  const setSession = useAuthStore((state) => state.setSession);
  const logout = useAuthStore((state) => state.logout);
  const setHydrated = useAuthStore((state) => state.setHydrated);

  useEffect(() => {
    AuthService.getSession()
      .then((session) => {
        if (session) {
          setSession(session);
        } else {
          logout();
        }
      })
      .finally(() => setHydrated(true));
  }, [setSession, logout, setHydrated]);

  return null;
}
