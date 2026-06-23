"use client";

import { AppSidebar } from "@/components/layout/app-sidebar";
import { useAuthGuard } from "@/hooks/use-auth-guard";
import { useAuthStore } from "@/stores/auth-store";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const user = useAuthGuard();
  const hydrated = useAuthStore((state) => state.hydrated);

  if (!hydrated) {
    return <div className="p-6 text-sm text-slate-600">Loading...</div>;
  }

  if (!user) {
    return <div className="p-6 text-sm text-slate-600">Redirecting to login...</div>;
  }

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
