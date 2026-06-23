import { jsonError, jsonOk } from "@/lib/api-utils";
import { COLLECTIONS, getDb } from "@/lib/mongodb";
import { requireAuth } from "@/lib/require-auth";
import type { FormDefinition } from "@/types/domain";
import type { NextRequest } from "next/server";

export async function GET() {
  const db = await getDb();
  const forms = await db.collection<FormDefinition>(COLLECTIONS.forms).find({}).toArray();
  return jsonOk(forms);
}

export async function POST(request: NextRequest) {
  const user = await requireAuth(request);
  if (!user) return jsonError("Unauthorized", 401);

  const body = (await request.json()) as FormDefinition;
  const db = await getDb();
  await db.collection(COLLECTIONS.forms).insertOne(body);
  return jsonOk(body, { status: 201 });
}
