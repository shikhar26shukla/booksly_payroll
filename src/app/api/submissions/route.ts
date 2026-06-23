import { jsonError, jsonOk } from "@/lib/api-utils";
import { sendSubmissionNotifications } from "@/lib/mail";
import { getNotificationEmails } from "@/lib/notification-settings";
import { COLLECTIONS, getDb } from "@/lib/mongodb";
import { requireAuth } from "@/lib/require-auth";
import type { Submission } from "@/types/domain";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const formLinkId = request.nextUrl.searchParams.get("formLinkId");
  const isPublicLookup = Boolean(formLinkId);

  if (!isPublicLookup) {
    const user = await requireAuth(request);
    if (!user) return jsonError("Unauthorized", 401);
  }

  const client = request.nextUrl.searchParams.get("client") ?? undefined;
  const month = request.nextUrl.searchParams.get("month") ?? undefined;
  const from = request.nextUrl.searchParams.get("from") ?? undefined;
  const to = request.nextUrl.searchParams.get("to") ?? undefined;

  const filter: Record<string, unknown> = {};
  if (formLinkId) filter.formLinkId = formLinkId;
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

  return jsonOk(submissions);
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as Omit<Submission, "id" | "submittedAt" | "correctionCount">;

  if (!body.formId || !body.periodMonth) {
    return jsonError("formId and periodMonth are required");
  }

  const db = await getDb();
  const submission: Submission = {
    ...body,
    id: `sub-${Date.now()}`,
    submittedAt: new Date().toISOString(),
    correctionCount: 0,
    status: body.status ?? "submitted",
    submittedBy: body.submittedBy ?? "Client",
  };

  await db.collection(COLLECTIONS.submissions).insertOne(submission);

  try {
    const recipients = await getNotificationEmails();
    if (recipients.length > 0) {
      await sendSubmissionNotifications(recipients, {
        clientName: submission.clientName,
        submittedBy: submission.submittedBy,
        formName: submission.formName,
        periodMonth: submission.periodMonth,
        submittedAt: submission.submittedAt,
        submissionId: submission.id,
      });
    }
  } catch (error) {
    console.error("[mail] Submission notification failed:", error);
  }

  return jsonOk(submission, { status: 201 });
}
