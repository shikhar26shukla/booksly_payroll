import { jsonError, jsonOk } from "@/lib/api-utils";
import {
  getOrCreateNotificationSettings,
  isValidNotificationEmail,
} from "@/lib/notification-settings";
import { COLLECTIONS, getDb } from "@/lib/mongodb";
import { requireAuth } from "@/lib/require-auth";
import type { NotificationSettings } from "@/types/domain";
import type { NextRequest } from "next/server";

const SETTINGS_ID = "default" as const;

export async function GET(request: NextRequest) {
  const user = await requireAuth(request);
  if (!user) return jsonError("Unauthorized", 401);

  const settings = await getOrCreateNotificationSettings();
  return jsonOk(settings);
}

export async function PUT(request: NextRequest) {
  const user = await requireAuth(request);
  if (!user) return jsonError("Unauthorized", 401);

  const body = (await request.json()) as { emails?: string[] };
  if (!Array.isArray(body.emails)) {
    return jsonError("emails must be an array");
  }

  const normalized = body.emails.map((e) => e.trim().toLowerCase()).filter(Boolean);
  const unique = [...new Set(normalized)];

  for (const email of unique) {
    if (!isValidNotificationEmail(email)) {
      return jsonError(`Invalid email: ${email}`);
    }
  }

  const db = await getDb();
  const updated: NotificationSettings = {
    id: SETTINGS_ID,
    emails: unique,
    updatedAt: new Date().toISOString(),
  };

  await db
    .collection(COLLECTIONS.notificationSettings)
    .updateOne({ id: SETTINGS_ID }, { $set: updated }, { upsert: true });

  return jsonOk(updated);
}
