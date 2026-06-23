import { jsonError, jsonOk } from "@/lib/api-utils";
import { COLLECTIONS, getDb } from "@/lib/mongodb";
import type { FormDefinition, FormLink, FormLinkWithForm } from "@/types/domain";
import type { NextRequest } from "next/server";

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  const { slug } = await context.params;
  const db = await getDb();
  const link = await db.collection<FormLink>(COLLECTIONS.formLinks).findOne({ slug, active: true });
  if (!link) return jsonError("Form link not found", 404);

  const form = await db.collection<FormDefinition>(COLLECTIONS.forms).findOne({ id: link.formId });
  if (!form) return jsonError("Form not found", 404);

  const result: FormLinkWithForm = { ...link, form };
  return jsonOk(result);
}
