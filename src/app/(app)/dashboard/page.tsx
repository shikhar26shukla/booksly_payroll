"use client";

import { PageHeader } from "@/components/layout/page-header";
import { FormService } from "@/services/form.service";
import { SubmissionService } from "@/services/submission.service";
import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function DashboardPage() {
  const { data: forms = [] } = useQuery({ queryKey: ["forms"], queryFn: FormService.list });
  const { data: submissions = [] } = useQuery({
    queryKey: ["submissions"],
    queryFn: () => SubmissionService.list(),
  });

  const chartData = [
    { label: "Forms", count: forms.length },
    { label: "Submissions", count: submissions.length },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        description="Overview of forms and recent submissions."
        title="Dashboard Overview"
      />
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border bg-white p-4">
          <p className="text-sm text-slate-500">Total Forms</p>
          <p className="text-2xl font-semibold">{forms.length}</p>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <p className="text-sm text-slate-500">Total Submissions</p>
          <p className="text-2xl font-semibold">{submissions.length}</p>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <p className="text-sm text-slate-500">With Corrections</p>
          <p className="text-2xl font-semibold">
            {submissions.filter((submission) => submission.correctionCount > 0).length}
          </p>
        </div>
      </div>
      <div className="h-72 rounded-lg border bg-white p-4">
        <p className="mb-4 text-sm font-medium">Statistics</p>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="label" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="#2563eb" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
