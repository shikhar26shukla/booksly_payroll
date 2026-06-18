"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import timesheet from "@/mocks/forms/timesheet-v2.json";
import { FormService } from "@/services/form.service";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function NewFormPage() {
  const [payload, setPayload] = useState(JSON.stringify(timesheet, null, 2));
  const router = useRouter();
  return (
    <div className="space-y-4">
      <PageHeader description="Basic JSON editor for metadata-driven forms." title="Create Form" />
      <Textarea
        className="min-h-[420px] font-mono text-xs"
        onChange={(event) => setPayload(event.target.value)}
        value={payload}
      />
      <Button
        onClick={async () => {
          try {
            const parsed = JSON.parse(payload);
            await FormService.create(parsed);
            toast.success("Form created.");
            router.push("/forms");
          } catch {
            toast.error("Invalid JSON payload.");
          }
        }}
        type="button"
      >
        Save Form
      </Button>
    </div>
  );
}
