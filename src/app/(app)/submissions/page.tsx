"use client";

import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { Input } from "@/components/ui/input";
import { SubmissionService } from "@/services/submission.service";
import type { Submission } from "@/types/domain";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useMemo, useState } from "react";

export default function SubmissionsPage() {
  const { data: submissions = [] } = useQuery({
    queryKey: ["submissions"],
    queryFn: SubmissionService.list,
  });
  const [search, setSearch] = useState("");
  const filtered = useMemo(
    () =>
      submissions.filter((item) => item.submittedBy.toLowerCase().includes(search.toLowerCase())),
    [search, submissions],
  );

  const columns: ColumnDef<Submission>[] = [
    { header: "Form", accessorKey: "formName" },
    { header: "Submitted By", accessorKey: "submittedBy" },
    {
      header: "Status",
      accessorKey: "status",
      cell: ({ row }) => <StatusBadge value={row.original.status} />,
    },
    {
      header: "Actions",
      cell: ({ row }) => (
        <Link className="text-blue-700 underline" href={`/submissions/${row.original.id}`}>
          View
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader description="Recent form submissions." title="Submission List" />
      <Input
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search by submitter..."
      />
      <DataTable columns={columns} data={filtered} />
    </div>
  );
}
