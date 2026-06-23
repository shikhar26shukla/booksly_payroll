import { jsonError, jsonOk } from "@/lib/api-utils";
import { COLLECTIONS, getDb } from "@/lib/mongodb";
import type { Submission } from "@/types/domain";
import type { NextRequest } from "next/server";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const db = await getDb();
  const submission = await db.collection<Submission>(COLLECTIONS.submissions).findOne({ id });
  if (!submission) return jsonError("Submission not found", 404);
  return jsonOk(submission);
}
