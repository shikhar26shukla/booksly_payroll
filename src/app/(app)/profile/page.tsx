"use client";

import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { UserService } from "@/services/user.service";
import { useQuery } from "@tanstack/react-query";

export default function ProfilePage() {
  const { data: user } = useQuery({ queryKey: ["profile"], queryFn: UserService.getCurrentUser });
  if (!user) return null;

  return (
    <div className="space-y-4">
      <PageHeader title="User Profile" />
      <div className="rounded border bg-white p-4">
        <p className="font-semibold">{user.name}</p>
        <p className="text-sm text-slate-600">{user.email}</p>
        <div className="mt-2">
          <StatusBadge value={user.role} />
        </div>
      </div>
    </div>
  );
}
