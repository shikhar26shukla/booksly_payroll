"use client";

import { PageHeader } from "@/components/layout/page-header";
import { DynamicFormRenderer } from "@/modules/form-engine/renderer/dynamic-form-renderer";
import { FormService } from "@/services/form.service";
import { SubmissionService } from "@/services/submission.service";
import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";

export default function FillFormPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data: form } = useQuery({
    queryKey: ["forms", params.id],
    queryFn: () => FormService.getById(params.id),
  });

  if (!form) return <div className="rounded border bg-white p-4">Loading form...</div>;

  return (
    <div className="space-y-4">
      <PageHeader description={form.description} title={`Fill: ${form.name}`} />
      <DynamicFormRenderer
        form={form}
        onSubmit={async (values) => {
          const submission = await SubmissionService.create({
            formId: form.id,
            formName: form.name,
            formVersion: form.version,
            clientName: form.clientName,
            submittedBy: "Demo Employee",
            status: "submitted",
            data: values,
          });
          toast.success("Submission saved.");
          router.push(`/submissions/${submission.id}`);
        }}
      />
    </div>
  );
}
