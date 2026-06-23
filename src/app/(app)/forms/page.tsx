"use client";

import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatFormClientLabel, formatFormDisplayName } from "@/lib/form-display";
import { FormService } from "@/services/form.service";
import type { FormDefinition } from "@/types/domain";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useMemo, useState } from "react";

export default function FormsPage() {
  const { data: forms = [] } = useQuery({ queryKey: ["forms"], queryFn: FormService.list });
  const [search, setSearch] = useState("");
  const filtered = useMemo(
    () => forms.filter((form) => form.name.toLowerCase().includes(search.toLowerCase())),
    [forms, search],
  );

  const columns: ColumnDef<FormDefinition>[] = [
    {
      header: "Name",
      accessorKey: "name",
      cell: ({ row }) => formatFormDisplayName(row.original),
    },
    {
      header: "Client",
      accessorKey: "clientName",
      cell: ({ row }) => formatFormClientLabel(row.original),
    },
    {
      header: "Status",
      accessorKey: "status",
      cell: ({ row }) => <StatusBadge value={row.original.status} />,
    },
    { header: "Version", accessorKey: "version" },
    {
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Link className="text-blue-700 underline" href={`/forms/${row.original.id}`}>
            View
          </Link>
          <Link className="text-blue-700 underline" href={`/forms/${row.original.id}/fill`}>
            Fill
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        action={
          <Link href="/forms/new">
            <Button type="button">Create Form</Button>
          </Link>
        }
        description="Search, filter and manage client forms."
        title="Form List"
      />
      <Input onChange={(event) => setSearch(event.target.value)} placeholder="Search forms..." />
      <DataTable columns={columns} data={filtered} />
    </div>
  );
}
