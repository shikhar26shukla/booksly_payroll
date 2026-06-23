"use client";

import { Input } from "@/components/ui/input";
import {
  useFieldArray,
  useWatch,
  type Control,
  type FieldValues,
  type UseFormRegister,
} from "react-hook-form";

const ATTENDANCE_CODES = ["P", "A", "SL", "AL"] as const;

export function MonthlyAttendanceRenderer({
  register,
  control,
  readOnly,
  periodMonth,
}: {
  register: UseFormRegister<FieldValues>;
  control: Control<FieldValues>;
  readOnly: boolean;
  periodMonth?: string;
}) {
  const { fields, append, remove } = useFieldArray({ control, name: "employees" });
  const employees = useWatch({ control, name: "employees" }) as
    | Array<{ name?: string; days?: Record<string, string> }>
    | undefined;
  const [year, month] = (periodMonth ?? new Date().toISOString().slice(0, 7))
    .split("-")
    .map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();
  const dayNumbers = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-slate-300 bg-white p-4">
        <h2 className="mb-2 text-lg font-semibold">Monthly Attendance</h2>
        <p className="mb-4 text-sm text-slate-600">
          Legend: P = Present, A = Absent, SL = Sick Leave, AL = Annual Leave
        </p>
        {!readOnly ? (
          <button
            className="mb-4 rounded bg-slate-700 px-3 py-1 text-sm text-white hover:bg-slate-800"
            onClick={() => append({ name: "", days: {} })}
            type="button"
          >
            Add Employee
          </button>
        ) : null}
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-xs">
            <thead>
              <tr>
                <th className="border bg-slate-100 px-2 py-1 text-left">Employee</th>
                {dayNumbers.map((day) => (
                  <th className="border bg-slate-100 px-1 py-1 text-center" key={day}>
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fields.map((row, rowIndex) => (
                <tr key={row.id}>
                  <td className="border p-1">
                    <Input
                      className="min-w-[120px] text-xs"
                      readOnly={readOnly}
                      {...register(`employees.${rowIndex}.name`)}
                    />
                  </td>
                  {dayNumbers.map((day) => (
                    <td className="border p-0.5" key={day}>
                      {readOnly ? (
                        <span className="block px-1 py-2 text-center">
                          {employees?.[rowIndex]?.days?.[String(day)] ?? ""}
                        </span>
                      ) : (
                        <select
                          className="w-full rounded border px-0.5 py-1 text-center text-xs"
                          {...register(`employees.${rowIndex}.days.${day}`)}
                          defaultValue=""
                        >
                          <option value="">-</option>
                          {ATTENDANCE_CODES.map((code) => (
                            <option key={code} value={code}>
                              {code}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>
                  ))}
                  {!readOnly ? (
                    <td className="border p-1">
                      <button
                        className="text-xs text-red-600"
                        onClick={() => remove(rowIndex)}
                        type="button"
                      >
                        Remove
                      </button>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <label className="mt-4 block text-sm">
          <span className="font-medium">Submitted by (optional)</span>
          <Input className="mt-1" readOnly={readOnly} {...register("submittedByName")} />
        </label>
      </div>
    </div>
  );
}
