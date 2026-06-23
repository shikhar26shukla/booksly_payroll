"use client";

import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/shared/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SubmissionService } from "@/services/submission.service";
import { FormService } from "@/services/form.service";
import type { Submission } from "@/types/domain";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";

export default function SubmissionsPage() {
  const [client, setClient] = useState("");
  const [month, setMonth] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const { data: submissions = [], refetch } = useQuery({
    queryKey: ["submissions", client, month, from, to],
    queryFn: () =>
      SubmissionService.list({
        clientName: client || undefined,
        month: month || undefined,
        from: from || undefined,
        to: to || undefined,
      }),
  });

  const { data: forms = [] } = useQuery({
    queryKey: ["forms"],
    queryFn: FormService.list,
  });

  const clients = useMemo(() => {
    const fromForms = forms.map((f) => f.clientName);
    const fromSubs = submissions.map((s) => s.clientName);
    return Array.from(new Set([...fromForms, ...fromSubs])).sort();
  }, [forms, submissions]);

  const columns: ColumnDef<Submission>[] = [
    {
      header: "Month",
      accessorKey: "periodMonth",
      cell: ({ row }) => row.original.periodMonth || "—",
    },
    { header: "Client", accessorKey: "clientName" },
    { header: "Form", accessorKey: "formName" },
    {
      header: "Submitted Date",
      accessorKey: "submittedAt",
      cell: ({ row }) => new Date(row.original.submittedAt).toLocaleDateString(),
    },
    {
      header: "Corrections",
      accessorKey: "correctionCount",
      cell: ({ row }) =>
        row.original.correctionCount > 0 ? (
          <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900">
            {row.original.correctionCount}
          </span>
        ) : (
          "0"
        ),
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

  const exportExcel = async () => {
    try {
      const blob = await SubmissionService.exportExcel({
        clientName: client || undefined,
        month: month || undefined,
        from: from || undefined,
        to: to || undefined,
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `timesheets-export-${new Date().toISOString().slice(0, 10)}.xlsx`;
      anchor.click();
      URL.revokeObjectURL(url);
      toast.success("Export downloaded.");
    } catch {
      toast.error("Export failed.");
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        action={
          <Button onClick={exportExcel} type="button">
            Export Excel
          </Button>
        }
        description="View all client timesheet submissions."
        title="Submissions"
      />
      <div className="grid gap-3 rounded-lg border bg-white p-4 md:grid-cols-4">
        <select
          className="rounded-md border px-3 py-2 text-sm"
          onChange={(e) => setClient(e.target.value)}
          value={client}
        >
          <option value="">All clients</option>
          {clients.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <Input onChange={(e) => setMonth(e.target.value)} type="month" value={month} />
        <Input onChange={(e) => setFrom(e.target.value)} type="date" value={from} />
        <Input onChange={(e) => setTo(e.target.value)} type="date" value={to} />
      </div>
      <Button onClick={() => refetch()} type="button">
        Apply Filters
      </Button>
      <DataTable columns={columns} data={submissions} />
    </div>
  );
}
