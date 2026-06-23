import { jsonError, jsonOk } from "@/lib/api-utils";
import { COLLECTIONS, getDb } from "@/lib/mongodb";
import { requireAuth } from "@/lib/require-auth";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const user = await requireAuth(request);
  if (!user) return jsonError("Unauthorized", 401);

  const db = await getDb();
  const [fromLinks, fromSubmissions, fromForms] = await Promise.all([
    db.collection(COLLECTIONS.formLinks).distinct("clientName"),
    db.collection(COLLECTIONS.submissions).distinct("clientName"),
    db.collection(COLLECTIONS.forms).distinct("clientName"),
  ]);

  const names = Array.from(
    new Set(
      [...fromLinks, ...fromSubmissions, ...fromForms].filter(
        (name): name is string => typeof name === "string" && name.trim().length > 0,
      ),
    ),
  ).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));

  return jsonOk({ names });
}
