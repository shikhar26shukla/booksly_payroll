import { APP_NAME } from "@/lib/constants";

export default function PublicFormLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b bg-white px-4 py-4">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-semibold text-slate-700">{APP_NAME}</p>
          <p className="text-xs text-slate-500">Client timesheet submission</p>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
