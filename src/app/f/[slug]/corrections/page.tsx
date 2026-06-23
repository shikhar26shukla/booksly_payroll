"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CorrectionService } from "@/services/correction.service";
import { FormLinkService } from "@/services/form-link.service";
import { SubmissionService } from "@/services/submission.service";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function PublicCorrectionsPage() {
  const params = useParams<{ slug: string }>();
  const [employeeName, setEmployeeName] = useState("");
  const [date, setDate] = useState("");
  const [oldValue, setOldValue] = useState("");
  const [newValue, setNewValue] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  const { data: linkData, isLoading } = useQuery({
    queryKey: ["form-link", params.slug],
    queryFn: () => FormLinkService.getBySlug(params.slug),
  });

  const { data: submissions = [] } = useQuery({
    queryKey: ["submissions", linkData?.id],
    queryFn: () =>
      linkData ? SubmissionService.list({ formLinkId: linkData.id }) : Promise.resolve([]),
    enabled: Boolean(linkData),
  });

  const submission = submissions[0] ?? null;

  if (isLoading) {
    return <div className="rounded border bg-white p-4">Loading...</div>;
  }

  if (!linkData) {
    return (
      <div className="rounded border bg-white p-4 text-red-600">
        This form link is invalid or has expired.
      </div>
    );
  }

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!submission) {
      toast.error("No submission found for this period. Submit the timesheet first.");
      return;
    }
    setLoading(true);
    try {
      await CorrectionService.create(submission.id, {
        employeeName,
        date,
        oldValue,
        newValue,
        reason,
      });
      toast.success("Change note submitted.");
      setEmployeeName("");
      setDate("");
      setOldValue("");
      setNewValue("");
      setReason("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to submit change note");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div className="rounded-lg border bg-white p-4">
        <h1 className="text-xl font-semibold">Add Change Note</h1>
        <p className="text-sm text-slate-600">
          {linkData.clientName} — {linkData.periodMonth}
        </p>
        <Link
          className="mt-2 inline-block text-sm text-blue-700 underline"
          href={`/f/${params.slug}`}
        >
          Back to timesheet form
        </Link>
      </div>

      {!submission ? (
        <div className="rounded border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          No submission exists yet for this link. Please submit the timesheet first.
        </div>
      ) : (
        <form className="space-y-4 rounded-lg border bg-white p-4" onSubmit={onSubmit}>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Employee</span>
            <Input
              onChange={(e) => setEmployeeName(e.target.value)}
              required
              value={employeeName}
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Date</span>
            <Input onChange={(e) => setDate(e.target.value)} required type="date" value={date} />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Current Value</span>
            <Input onChange={(e) => setOldValue(e.target.value)} required value={oldValue} />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Correct Value</span>
            <Input onChange={(e) => setNewValue(e.target.value)} required value={newValue} />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Reason</span>
            <Textarea onChange={(e) => setReason(e.target.value)} rows={3} value={reason} />
          </label>
          <Button disabled={loading} type="submit">
            {loading ? "Submitting..." : "Submit Change Note"}
          </Button>
        </form>
      )}
    </div>
  );
}
