import { apiFetch } from "@/lib/api-client";
import type { NotificationSettings } from "@/types/domain";

export const NotificationSettingsService = {
  async get() {
    return apiFetch<NotificationSettings>("/api/settings/notification-emails");
  },
  async update(emails: string[]) {
    return apiFetch<NotificationSettings>("/api/settings/notification-emails", {
      method: "PUT",
      body: JSON.stringify({ emails }),
    });
  },
};
