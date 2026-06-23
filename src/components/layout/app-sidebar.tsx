"use client";

import { AuthService } from "@/services/auth.service";
import { APP_NAME, NAV_ITEMS } from "@/lib/constants";
import { useAuthStore } from "@/stores/auth-store";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);

  return (
    <aside className="w-64 border-r border-slate-200 bg-white p-4">
      <div className="mb-6 text-lg font-bold">{APP_NAME}</div>
      <nav className="space-y-1">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              className={`block rounded-md px-3 py-2 text-sm ${active ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"}`}
              href={item.href}
              key={item.href}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <Button
        className="mt-6 w-full bg-slate-800 hover:bg-slate-900"
        onClick={async () => {
          await AuthService.logout();
          logout();
          router.push("/login");
        }}
        type="button"
      >
        Logout
      </Button>
    </aside>
  );
}
