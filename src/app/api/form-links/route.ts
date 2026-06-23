import { jsonError, jsonOk, slugify } from "@/lib/api-utils";
import { COLLECTIONS, getDb } from "@/lib/mongodb";
import { requireAuth } from "@/lib/require-auth";
import type { FormLink } from "@/types/domain";
import type { Db } from "mongodb";
import type { NextRequest } from "next/server";

async function uniqueSlug(db: Db, baseSlug: string): Promise<string> {
  let candidate = baseSlug;
  let suffix = 2;
  while (await db.collection(COLLECTIONS.formLinks).findOne({ slug: candidate })) {
    candidate = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}

export async function GET(request: NextRequest) {
  const user = await requireAuth(request);
  if (!user) return jsonError("Unauthorized", 401);

  const formId = request.nextUrl.searchParams.get("formId");
  const db = await getDb();
  const filter = formId ? { formId } : {};
  const links = await db
    .collection<FormLink>(COLLECTIONS.formLinks)
    .find(filter)
    .sort({ createdAt: -1 })
    .toArray();
  return jsonOk(links);
}

export async function POST(request: NextRequest) {
  const user = await requireAuth(request);
  if (!user) return jsonError("Unauthorized", 401);

  const body = (await request.json()) as {
    formId: string;
    clientId: string;
    clientName: string;
    periodMonth: string;
    label?: string;
    slug?: string;
  };

  if (!body.formId || !body.clientId || !body.clientName || !body.periodMonth) {
    return jsonError("formId, clientId, clientName, and periodMonth are required");
  }

  const db = await getDb();
  const form = await db.collection(COLLECTIONS.forms).findOne({ id: body.formId });
  if (!form) return jsonError("Form not found", 404);

  const baseSlug = body.slug ?? slugify(`${body.clientName}-${body.periodMonth}`);
  const slug = await uniqueSlug(db, baseSlug);

  const link: FormLink = {
    id: `link-${Date.now()}`,
    slug,
    formId: body.formId,
    clientId: body.clientId,
    clientName: body.clientName,
    periodMonth: body.periodMonth,
    label: body.label ?? `${body.clientName} — ${body.periodMonth}`,
    active: true,
    createdAt: new Date().toISOString(),
  };

  await db.collection(COLLECTIONS.formLinks).insertOne(link);
  return jsonOk(link, { status: 201 });
}
