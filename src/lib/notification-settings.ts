import { COLLECTIONS, getDb } from "@/lib/mongodb";
import type { NotificationSettings } from "@/types/domain";

const SETTINGS_ID = "default" as const;

export async function getOrCreateNotificationSettings(): Promise<NotificationSettings> {
  const db = await getDb();
  const existing = await db
    .collection<NotificationSettings>(COLLECTIONS.notificationSettings)
    .findOne({ id: SETTINGS_ID });

  if (existing) return existing;

  const defaults: NotificationSettings = {
    id: SETTINGS_ID,
    emails: [],
    updatedAt: new Date().toISOString(),
  };
  await db.collection(COLLECTIONS.notificationSettings).insertOne(defaults);
  return defaults;
}

export async function getNotificationEmails(): Promise<string[]> {
  const settings = await getOrCreateNotificationSettings();
  return settings.emails;
}

export function isValidNotificationEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
