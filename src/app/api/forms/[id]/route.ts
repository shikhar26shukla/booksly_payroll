import { jsonError, jsonOk } from "@/lib/api-utils";
import { COLLECTIONS, getDb } from "@/lib/mongodb";
import { requireAuth } from "@/lib/require-auth";
import type { FormDefinition } from "@/types/domain";
import type { NextRequest } from "next/server";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const db = await getDb();
  const form = await db.collection<FormDefinition>(COLLECTIONS.forms).findOne({ id });
  if (!form) return jsonError("Form not found", 404);
  return jsonOk(form);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const user = await requireAuth(request);
  if (!user) return jsonError("Unauthorized", 401);

  const { id } = await context.params;
  const body = (await request.json()) as Partial<FormDefinition>;
  const db = await getDb();
  const result = await db
    .collection<FormDefinition>(COLLECTIONS.forms)
    .findOneAndUpdate({ id }, { $set: body }, { returnDocument: "after" });

  if (!result) return jsonError("Form not found", 404);
  return jsonOk(result);
}
