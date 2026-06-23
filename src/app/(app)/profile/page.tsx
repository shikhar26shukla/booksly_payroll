"use client";

import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NotificationSettingsService } from "@/services/notification-settings.service";
import { useAuthStore } from "@/stores/auth-store";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();
  const [newEmail, setNewEmail] = useState("");

  const { data: settings } = useQuery({
    queryKey: ["notification-settings"],
    queryFn: NotificationSettingsService.get,
  });

  const saveMutation = useMutation({
    mutationFn: (emails: string[]) => NotificationSettingsService.update(emails),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notification-settings"] });
      toast.success("Notification emails saved.");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Unable to save emails");
    },
  });

  if (!user) return null;

  const emails = settings?.emails ?? [];

  const addEmail = () => {
    const trimmed = newEmail.trim().toLowerCase();
    if (!trimmed) return;
    if (emails.includes(trimmed)) {
      toast.error("Email already added.");
      return;
    }
    saveMutation.mutate([...emails, trimmed]);
    setNewEmail("");
  };

  const removeEmail = (email: string) => {
    saveMutation.mutate(emails.filter((e) => e !== email));
  };

  return (
    <div className="space-y-4">
      <PageHeader title="User Profile" />
      <div className="rounded border bg-white p-4">
        <p className="font-semibold">{user.name}</p>
        <p className="text-sm text-slate-600">{user.email}</p>
        <div className="mt-2">
          <StatusBadge value={user.role} />
        </div>
      </div>

      <div className="rounded-lg border bg-white p-4 space-y-4">
        <div>
          <h3 className="text-sm font-semibold">Submission Notification Emails</h3>
          <p className="text-sm text-slate-600">
            These addresses receive an email when a client submits a timesheet via a public link.
          </p>
        </div>

        {emails.length === 0 ? (
          <p className="text-sm text-slate-500">No notification emails configured yet.</p>
        ) : (
          <ul className="space-y-2">
            {emails.map((email) => (
              <li
                className="flex items-center justify-between rounded border px-3 py-2 text-sm"
                key={email}
              >
                <span>{email}</span>
                <Button
                  className="bg-red-600 hover:bg-red-700"
                  disabled={saveMutation.isPending}
                  onClick={() => removeEmail(email)}
                  type="button"
                >
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        )}

        <div className="flex gap-2">
          <Input
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="Add email address"
            type="email"
            value={newEmail}
          />
          <Button disabled={saveMutation.isPending} onClick={addEmail} type="button">
            Add Email
          </Button>
        </div>
      </div>
    </div>
  );
}
