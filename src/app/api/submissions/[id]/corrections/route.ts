import { jsonError, jsonOk } from "@/lib/api-utils";
import { COLLECTIONS, getDb } from "@/lib/mongodb";
import type { CorrectionNote } from "@/types/domain";
import type { NextRequest } from "next/server";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const db = await getDb();
  const notes = await db
    .collection<CorrectionNote>(COLLECTIONS.correctionNotes)
    .find({ submissionId: id })
    .sort({ createdAt: -1 })
    .toArray();
  return jsonOk(notes);
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const body = (await request.json()) as Omit<CorrectionNote, "id" | "submissionId" | "createdAt">;

  if (!body.employeeName || !body.date || !body.oldValue || !body.newValue) {
    return jsonError("employeeName, date, oldValue, and newValue are required");
  }

  const db = await getDb();
  const submission = await db.collection(COLLECTIONS.submissions).findOne({ id });
  if (!submission) return jsonError("Submission not found", 404);

  const note: CorrectionNote = {
    id: `corr-${Date.now()}`,
    submissionId: id,
    employeeName: body.employeeName,
    date: body.date,
    oldValue: body.oldValue,
    newValue: body.newValue,
    reason: body.reason ?? "",
    createdAt: new Date().toISOString(),
  };

  await db.collection(COLLECTIONS.correctionNotes).insertOne(note);
  await db.collection(COLLECTIONS.submissions).updateOne({ id }, { $inc: { correctionCount: 1 } });

  return jsonOk(note, { status: 201 });
}
