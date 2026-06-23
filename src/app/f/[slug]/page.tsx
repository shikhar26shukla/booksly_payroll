"use client";

import { DynamicFormRenderer } from "@/modules/form-engine/renderer/dynamic-form-renderer";
import { FormLinkService } from "@/services/form-link.service";
import { SubmissionService } from "@/services/submission.service";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";

export default function PublicFormPage() {
  const params = useParams<{ slug: string }>();
  const {
    data: linkData,
    isLoading,
    error,
    isError,
  } = useQuery({
    queryKey: ["form-link", params.slug],
    queryFn: () => FormLinkService.getBySlug(params.slug),
    retry: false,
  });

  if (isLoading) {
    return <div className="rounded border bg-white p-4">Loading form...</div>;
  }

  if (isError && error instanceof Error && !error.message.includes("not found")) {
    return (
      <div className="rounded border border-red-200 bg-red-50 p-4 text-red-700">
        Unable to load form. Check server connection and ensure MongoDB is configured.
      </div>
    );
  }

  if (!linkData) {
    return (
      <div className="rounded border border-red-200 bg-red-50 p-4 text-red-700">
        This form link is invalid or has expired.
      </div>
    );
  }

  const { form, ...link } = linkData;

  return (
    <div className="space-y-4">
      <div className="rounded-lg border bg-white p-4">
        <h1 className="text-xl font-semibold">{form.name}</h1>
        <p className="mt-1 text-lg font-medium text-slate-800">{link.clientName}</p>
        <p className="text-sm text-slate-600">Period: {link.periodMonth}</p>
        <Link
          className="mt-2 inline-block text-sm text-blue-700 underline"
          href={`/f/${link.slug}/corrections`}
        >
          Add Change Note
        </Link>
      </div>
      <DynamicFormRenderer
        clientName={link.clientName}
        clientNumber={form.clientId}
        form={form}
        periodMonth={link.periodMonth}
        submitLabel="Submit Timesheet"
        onSubmit={async (values) => {
          try {
            const submittedBy = (values.submittedByName as string | undefined)?.trim() || "Client";
            const { submittedByName: _ignored, ...data } = values;
            await SubmissionService.create({
              formId: form.id,
              formName: form.name,
              formVersion: form.version,
              clientName: link.clientName,
              submittedBy,
              status: "submitted",
              data,
              formLinkId: link.id,
              periodMonth: link.periodMonth,
            });
            toast.success("Timesheet submitted successfully.");
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Submission failed.");
          }
        }}
      />
      <div className="rounded border border-dashed bg-white p-4 text-sm text-slate-600">
        Need to correct a previous submission?{" "}
        <Link className="text-blue-700 underline" href={`/f/${link.slug}/corrections`}>
          Add a change note
        </Link>
      </div>
    </div>
  );
}
