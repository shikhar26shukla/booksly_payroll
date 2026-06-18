"use client";

import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { UserService } from "@/services/user.service";
import type { User } from "@/types/domain";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";

export default function UsersPage() {
  const { data: users = [] } = useQuery({ queryKey: ["users"], queryFn: UserService.list });
  const columns: ColumnDef<User>[] = [
    { header: "Name", accessorKey: "name" },
    { header: "Email", accessorKey: "email" },
    { header: "Team", accessorKey: "team" },
    {
      header: "Role",
      accessorKey: "role",
      cell: ({ row }) => <StatusBadge value={row.original.role} />,
    },
    {
      header: "Actions",
      cell: ({ row }) => (
        <Link className="text-blue-700 underline" href={`/users/${row.original.id}`}>
          View
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader description="Mock user management module." title="User List" />
      <DataTable columns={columns} data={users} />
    </div>
  );
}
