"use client";

import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { FormService } from "@/services/form.service";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function FormDetailPage() {
  const params = useParams<{ id: string }>();
  const { data: form } = useQuery({
    queryKey: ["forms", params.id],
    queryFn: () => FormService.getById(params.id),
  });

  if (!form) return <div className="rounded border bg-white p-4">Form not found.</div>;

  return (
    <div className="space-y-4">
      <PageHeader
        action={
          <div className="flex gap-2">
            <Link href={`/forms/${form.id}/edit`}>
              <Button className="bg-slate-700 hover:bg-slate-800" type="button">
                Edit Definition
              </Button>
            </Link>
            <Link href={`/forms/${form.id}/fill`}>
              <Button type="button">Fill Form</Button>
            </Link>
          </div>
        }
        description={form.description}
        title="Form Details"
      />
      <div className="rounded-lg border bg-white p-4">
        <p className="mb-2 text-sm">
          <strong>Name:</strong> {form.name}
        </p>
        <p className="mb-2 text-sm">
          <strong>Client:</strong> {form.clientName}
        </p>
        <p className="mb-2 text-sm">
          <strong>Version:</strong> {form.version}
        </p>
        <StatusBadge value={form.status} />
      </div>
      <div className="rounded-lg border bg-white p-4">
        <h3 className="mb-2 text-sm font-semibold">Versioning Placeholder</h3>
        <p className="text-sm text-slate-600">Version history and compare tools are planned.</p>
      </div>
    </div>
  );
}
