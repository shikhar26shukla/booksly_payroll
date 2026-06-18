"use client";

import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { DynamicFormRenderer } from "@/modules/form-engine/renderer/dynamic-form-renderer";
import { FormService } from "@/services/form.service";
import { SubmissionService } from "@/services/submission.service";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { toast } from "sonner";

export default function SubmissionDetailPage() {
  const params = useParams<{ id: string }>();
  const { data: submission } = useQuery({
    queryKey: ["submissions", params.id],
    queryFn: () => SubmissionService.getById(params.id),
  });
  const { data: form } = useQuery({
    queryKey: ["forms", submission?.formId],
    queryFn: () => (submission ? FormService.getById(submission.formId) : null),
    enabled: Boolean(submission),
  });

  if (!submission) return <div className="rounded border bg-white p-4">Submission not found.</div>;

  return (
    <div className="space-y-4">
      <PageHeader
        action={
          <Button onClick={() => toast.message("Export placeholder.")} type="button">
            Export
          </Button>
        }
        description={`Submitted by ${submission.submittedBy}`}
        title="Submission Details"
      />
      <div className="rounded border bg-white p-4">
        <StatusBadge value={submission.status} />
      </div>
      {form ? <DynamicFormRenderer form={form} initialValues={submission.data} readOnly /> : null}
    </div>
  );
}
