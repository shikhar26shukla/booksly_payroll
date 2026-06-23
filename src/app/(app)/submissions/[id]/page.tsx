"use client";

import { PageHeader } from "@/components/layout/page-header";
import { DynamicFormRenderer } from "@/modules/form-engine/renderer/dynamic-form-renderer";
import { Button } from "@/components/ui/button";
import { CorrectionService } from "@/services/correction.service";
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
  const { data: corrections = [] } = useQuery({
    queryKey: ["corrections", params.id],
    queryFn: () => CorrectionService.list(params.id),
    enabled: Boolean(params.id),
  });

  if (!submission) return <div className="rounded border bg-white p-4">Submission not found.</div>;

  const exportOne = async () => {
    try {
      const blob = await SubmissionService.exportExcel({ submissionId: submission.id });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `submission-${submission.id}.xlsx`;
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
          <Button onClick={exportOne} type="button">
            Export
          </Button>
        }
        description={`${submission.clientName} — ${submission.periodMonth} — submitted by ${submission.submittedBy}`}
        title="Submission Details"
      />

      {submission.correctionCount > 0 ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          This month has {submission.correctionCount} correction
          {submission.correctionCount === 1 ? "" : "s"}.
        </div>
      ) : null}

      <div className="rounded-lg border bg-white p-4 text-sm">
        <p>
          <strong>Submitted:</strong> {new Date(submission.submittedAt).toLocaleString()}
        </p>
      </div>

      {form ? (
        <DynamicFormRenderer
          form={form}
          initialValues={submission.data}
          periodMonth={submission.periodMonth}
          readOnly
        />
      ) : null}

      <div className="rounded-lg border bg-white p-4">
        <h3 className="mb-3 text-sm font-semibold">Change Notes</h3>
        {corrections.length === 0 ? (
          <p className="text-sm text-slate-600">No corrections recorded.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr>
                  <th className="border bg-slate-100 px-3 py-2 text-left">Employee</th>
                  <th className="border bg-slate-100 px-3 py-2 text-left">Date</th>
                  <th className="border bg-slate-100 px-3 py-2 text-left">Old</th>
                  <th className="border bg-slate-100 px-3 py-2 text-left">New</th>
                  <th className="border bg-slate-100 px-3 py-2 text-left">Note Date</th>
                  <th className="border bg-slate-100 px-3 py-2 text-left">Reason</th>
                </tr>
              </thead>
              <tbody>
                {corrections.map((note) => (
                  <tr key={note.id}>
                    <td className="border px-3 py-2">{note.employeeName}</td>
                    <td className="border px-3 py-2">{note.date}</td>
                    <td className="border px-3 py-2">{note.oldValue}</td>
                    <td className="border px-3 py-2">{note.newValue}</td>
                    <td className="border px-3 py-2">
                      {new Date(note.createdAt).toLocaleDateString()}
                    </td>
                    <td className="border px-3 py-2">{note.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
