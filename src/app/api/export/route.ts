import { jsonError } from "@/lib/api-utils";
import { COLLECTIONS, getDb } from "@/lib/mongodb";
import { requireAuth } from "@/lib/require-auth";
import type { CorrectionNote, Submission } from "@/types/domain";
import ExcelJS from "exceljs";
import type { NextRequest } from "next/server";

function flattenData(data: Record<string, unknown>, prefix = ""): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(data)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value === null || value === undefined) {
      result[fullKey] = "";
    } else if (typeof value === "object" && !Array.isArray(value)) {
      Object.assign(result, flattenData(value as Record<string, unknown>, fullKey));
    } else {
      result[fullKey] = typeof value === "string" ? value : JSON.stringify(value);
    }
  }
  return result;
}

export async function GET(request: NextRequest) {
  const user = await requireAuth(request);
  if (!user) return jsonError("Unauthorized", 401);

  const submissionId = request.nextUrl.searchParams.get("submissionId");
  const client = request.nextUrl.searchParams.get("client") ?? undefined;
  const month = request.nextUrl.searchParams.get("month") ?? undefined;
  const from = request.nextUrl.searchParams.get("from") ?? undefined;
  const to = request.nextUrl.searchParams.get("to") ?? undefined;

  const filter: Record<string, unknown> = {};
  if (submissionId) filter.id = submissionId;
  if (client) filter.clientName = client;
  if (month) filter.periodMonth = month;
  if (from || to) {
    filter.submittedAt = {};
    if (from) (filter.submittedAt as Record<string, string>).$gte = from;
    if (to) (filter.submittedAt as Record<string, string>).$lte = `${to}T23:59:59.999Z`;
  }

  const db = await getDb();
  const submissions = await db
    .collection<Submission>(COLLECTIONS.submissions)
    .find(filter)
    .sort({ submittedAt: -1 })
    .toArray();

  const submissionIds = submissions.map((s) => s.id);
  const corrections = submissionIds.length
    ? await db
        .collection<CorrectionNote>(COLLECTIONS.correctionNotes)
        .find({ submissionId: { $in: submissionIds } })
        .sort({ createdAt: -1 })
        .toArray()
    : [];

  const workbook = new ExcelJS.Workbook();
  const submissionsSheet = workbook.addWorksheet("Submissions");
  submissionsSheet.addRow([
    "ID",
    "Form",
    "Client",
    "Month",
    "Submitted By",
    "Submitted At",
    "Corrections",
    "Data (JSON)",
  ]);

  for (const submission of submissions) {
    submissionsSheet.addRow([
      submission.id,
      submission.formName,
      submission.clientName,
      submission.periodMonth,
      submission.submittedBy,
      submission.submittedAt,
      submission.correctionCount,
      JSON.stringify(submission.data),
    ]);
  }

  const flatSheet = workbook.addWorksheet("Submissions Flat");
  const flatKeys = new Set<string>();
  const flatRows = submissions.map((submission) => {
    const flat = flattenData(submission.data);
    Object.keys(flat).forEach((k) => flatKeys.add(k));
    return { submission, flat };
  });

  const flatHeaders = ["ID", "Client", "Month", "Submitted At", ...Array.from(flatKeys).sort()];
  flatSheet.addRow(flatHeaders);
  for (const { submission, flat } of flatRows) {
    flatSheet.addRow([
      submission.id,
      submission.clientName,
      submission.periodMonth,
      submission.submittedAt,
      ...Array.from(flatKeys)
        .sort()
        .map((k) => flat[k] ?? ""),
    ]);
  }

  const correctionsSheet = workbook.addWorksheet("Corrections");
  correctionsSheet.addRow([
    "Submission ID",
    "Client",
    "Month",
    "Employee",
    "Date",
    "Old Value",
    "New Value",
    "Reason",
    "Note Date",
  ]);

  for (const note of corrections) {
    const submission = submissions.find((s) => s.id === note.submissionId);
    correctionsSheet.addRow([
      note.submissionId,
      submission?.clientName ?? "",
      submission?.periodMonth ?? "",
      note.employeeName,
      note.date,
      note.oldValue,
      note.newValue,
      note.reason,
      note.createdAt,
    ]);
  }

  const buffer = await workbook.xlsx.writeBuffer();
  const filename = submissionId
    ? `submission-${submissionId}.xlsx`
    : `timesheets-export-${new Date().toISOString().slice(0, 10)}.xlsx`;

  return new Response(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
