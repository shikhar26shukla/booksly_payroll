"use client";

import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { UserService } from "@/services/user.service";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

export default function UserDetailPage() {
  const params = useParams<{ id: string }>();
  const { data: user } = useQuery({
    queryKey: ["users", params.id],
    queryFn: () => UserService.getById(params.id),
  });

  if (!user) return <div className="rounded border bg-white p-4">User not found.</div>;

  return (
    <div className="space-y-4">
      <PageHeader title="User Details" />
      <div className="rounded border bg-white p-4">
        <p>
          <strong>Name:</strong> {user.name}
        </p>
        <p>
          <strong>Email:</strong> {user.email}
        </p>
        <p>
          <strong>Team:</strong> {user.team}
        </p>
        <div className="mt-2">
          <StatusBadge value={user.role} />
        </div>
      </div>
    </div>
  );
}
