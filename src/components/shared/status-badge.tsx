import type { FormStatus, SubmissionStatus, UserRole } from "@/types/domain";
import { cn } from "@/lib/utils";

const classes: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-800",
  draft: "bg-amber-100 text-amber-800",
  archived: "bg-slate-200 text-slate-700",
  submitted: "bg-blue-100 text-blue-800",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-800",
  employee: "bg-slate-100 text-slate-700",
  manager: "bg-indigo-100 text-indigo-800",
  admin: "bg-purple-100 text-purple-800",
};

export function StatusBadge({ value }: { value: FormStatus | SubmissionStatus | UserRole }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2 py-1 text-xs font-semibold capitalize",
        classes[value],
      )}
    >
      {value.replaceAll("_", " ")}
    </span>
  );
}
