"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FormService } from "@/services/form.service";
import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function EditFormPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data: form } = useQuery({
    queryKey: ["forms", params.id],
    queryFn: () => FormService.getById(params.id),
  });
  const [payload, setPayload] = useState("");

  if (!form) return <div className="rounded border bg-white p-4">Form not found.</div>;

  const editorValue = payload || JSON.stringify(form, null, 2);

  return (
    <div className="space-y-4">
      <PageHeader title="Edit Form" />
      <Textarea
        className="min-h-[420px] font-mono text-xs"
        onChange={(event) => setPayload(event.target.value)}
        value={editorValue}
      />
      <Button
        onClick={async () => {
          try {
            const parsed = JSON.parse(payload);
            await FormService.update(params.id, parsed);
            toast.success("Form updated.");
            router.push(`/forms/${params.id}`);
          } catch {
            toast.error("Invalid JSON payload.");
          }
        }}
        type="button"
      >
        Save Changes
      </Button>
    </div>
  );
}
