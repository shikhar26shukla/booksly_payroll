"use client";

import { Input } from "@/components/ui/input";
import {
  useFieldArray,
  type Control,
  type FieldValues,
  type UseFormRegister,
} from "react-hook-form";

export function ProjectHoursRenderer({
  register,
  control,
  readOnly,
}: {
  register: UseFormRegister<FieldValues>;
  control: Control<FieldValues>;
  readOnly: boolean;
}) {
  const { fields, append, remove } = useFieldArray({ control, name: "entries" });

  return (
    <div className="space-y-4 rounded-lg border border-slate-300 bg-white p-4">
      <h2 className="text-lg font-semibold">Project Hours</h2>
      {!readOnly ? (
        <button
          className="rounded bg-slate-700 px-3 py-1 text-sm text-white hover:bg-slate-800"
          onClick={() => append({ employeeName: "", project: "", hours: "", costCentre: "" })}
          type="button"
        >
          Add Row
        </button>
      ) : null}
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className="border bg-slate-100 px-3 py-2 text-left">Employee</th>
              <th className="border bg-slate-100 px-3 py-2 text-left">Project</th>
              <th className="border bg-slate-100 px-3 py-2 text-left">Hours</th>
              <th className="border bg-slate-100 px-3 py-2 text-left">Cost Centre</th>
              {!readOnly ? <th className="border bg-slate-100 px-3 py-2" /> : null}
            </tr>
          </thead>
          <tbody>
            {fields.map((row, index) => (
              <tr key={row.id}>
                <td className="border p-2">
                  <Input readOnly={readOnly} {...register(`entries.${index}.employeeName`)} />
                </td>
                <td className="border p-2">
                  <Input readOnly={readOnly} {...register(`entries.${index}.project`)} />
                </td>
                <td className="border p-2">
                  <Input
                    readOnly={readOnly}
                    type="number"
                    step="0.5"
                    {...register(`entries.${index}.hours`)}
                  />
                </td>
                <td className="border p-2">
                  <Input readOnly={readOnly} {...register(`entries.${index}.costCentre`)} />
                </td>
                {!readOnly ? (
                  <td className="border p-2">
                    <button
                      className="text-xs text-red-600"
                      onClick={() => remove(index)}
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
      <label className="block text-sm">
        <span className="font-medium">Submitted by (optional)</span>
        <Input className="mt-1" readOnly={readOnly} {...register("submittedByName")} />
      </label>
    </div>
  );
}
