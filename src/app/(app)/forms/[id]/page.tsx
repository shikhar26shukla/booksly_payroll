"use client";

import { ClientNameInput } from "@/components/shared/client-name-input";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/shared/status-badge";
import { currentMonthLocal } from "@/lib/date-utils";
import { formatFormClientLabel, formatFormDisplayName } from "@/lib/form-display";
import { FormLinkService } from "@/services/form-link.service";
import { FormService } from "@/services/form.service";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function FormDetailPage() {
  const params = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [periodMonth, setPeriodMonth] = useState(currentMonthLocal);
  const [clientName, setClientName] = useState("");
  const [creating, setCreating] = useState(false);

  const { data: form } = useQuery({
    queryKey: ["forms", params.id],
    queryFn: () => FormService.getById(params.id),
  });

  const {
    data: links = [],
    isError: linksError,
    error: linksQueryError,
  } = useQuery({
    queryKey: ["form-links", params.id],
    queryFn: () => FormLinkService.list(params.id),
    enabled: Boolean(params.id),
    retry: false,
  });

  const linksAuthError =
    linksError && linksQueryError instanceof Error && /unauthorized/i.test(linksQueryError.message);

  if (!form) return <div className="rounded border bg-white p-4">Form not found.</div>;

  const copyLink = (slug: string) => {
    const url = `${window.location.origin}/f/${slug}`;
    void navigator.clipboard.writeText(url);
    toast.success("Link copied to clipboard.");
  };

  const createLink = async () => {
    if (!clientName.trim()) {
      toast.error("Client name is required.");
      return;
    }
    setCreating(true);
    try {
      await FormLinkService.create({
        formId: form.id,
        clientId: form.clientId,
        clientName: clientName.trim(),
        periodMonth,
        label: `${clientName.trim()} — ${periodMonth}`,
      });
      await queryClient.invalidateQueries({ queryKey: ["form-links", params.id] });
      await queryClient.invalidateQueries({ queryKey: ["clients"] });
      toast.success("Form link created.");
      setClientName("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to create link");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        action={
          <div className="flex gap-2">
            <Link href={`/forms/${form.id}/edit`}>
              <Button className="bg-slate-700 hover:bg-slate-800" type="button">
                Edit Definition
              </Button>
            </Link>
            <Link href={`/forms/${form.id}/fill`}>
              <Button type="button">Fill Form (Admin)</Button>
            </Link>
          </div>
        }
        description={form.description}
        title="Form Details"
      />
      <div className="rounded-lg border bg-white p-4">
        <p className="mb-2 text-sm">
          <strong>Name:</strong> {formatFormDisplayName(form)}
        </p>
        <p className="mb-2 text-sm">
          <strong>Client:</strong> {formatFormClientLabel(form)}
        </p>
        <p className="mb-2 text-sm">
          <strong>Template:</strong> {form.rendererType ?? "generic"}
        </p>
        <p className="mb-2 text-sm">
          <strong>Version:</strong> {form.version}
        </p>
        <StatusBadge value={form.status} />
      </div>

      <div className="rounded-lg border bg-white p-4 space-y-4">
        <h3 className="text-sm font-semibold">Create Client Link</h3>
        <p className="text-sm text-slate-600">
          Generate a shareable link for a client to fill and submit this form.
        </p>
        <div className="grid gap-3 md:grid-cols-3">
          <ClientNameInput disabled={creating} onChange={setClientName} value={clientName} />
          <Input
            onChange={(e) => setPeriodMonth(e.target.value)}
            type="month"
            value={periodMonth}
          />
          <Button disabled={creating} onClick={createLink} type="button">
            {creating ? "Creating..." : "Create Link"}
          </Button>
        </div>
      </div>

      <div className="rounded-lg border bg-white p-4">
        <h3 className="mb-3 text-sm font-semibold">Active Links</h3>
        {linksAuthError ? (
          <p className="text-sm text-red-600">
            Session expired or invalid. You will be redirected to login.
          </p>
        ) : links.length === 0 ? (
          <p className="text-sm text-slate-600">No links created yet.</p>
        ) : (
          <div className="space-y-2">
            {links.map((link) => (
              <div
                className="flex flex-wrap items-center justify-between gap-2 rounded border p-3 text-sm"
                key={link.id}
              >
                <div>
                  <p className="font-medium">{link.label}</p>
                  <p className="text-slate-600">/f/{link.slug}</p>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => copyLink(link.slug)} type="button">
                    Copy Link
                  </Button>
                  <Link href={`/f/${link.slug}`} target="_blank">
                    <Button className="bg-slate-700 hover:bg-slate-800" type="button">
                      Open
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
