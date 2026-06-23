"use client";

import { Input } from "@/components/ui/input";
import {
  calculateGrandTotal,
  calculateStaffRow,
  numericFieldEquals,
  type StaffRowInput,
} from "@/lib/monthly-salary-calc";
import { useEffect } from "react";
import {
  useFieldArray,
  useWatch,
  type Control,
  type FieldValues,
  type UseFormRegister,
  type UseFormSetValue,
} from "react-hook-form";

const EMPTY_STAFF_ROW = {
  staffName: "",
  monthlySalary: "",
  contractualHours: "",
  payRate: "",
  hoursWorked: "",
  holidayHoursPay: "",
  overtime: "",
  totalHours: "",
  totalPay: "",
  additionalPay: "",
  comments: "",
};

function formatPeriodMonth(periodMonth?: string): string {
  if (!periodMonth) return "";
  const [year, month] = periodMonth.split("-").map(Number);
  if (!year || !month) return periodMonth;
  return new Date(year, month - 1, 1).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
}

export function MonthlySalaryRenderer({
  register,
  control,
  setValue,
  readOnly,
  periodMonth,
  clientName,
  clientNumber,
}: {
  register: UseFormRegister<FieldValues>;
  control: Control<FieldValues>;
  setValue: UseFormSetValue<FieldValues>;
  readOnly: boolean;
  periodMonth?: string;
  clientName?: string;
  clientNumber?: string;
}) {
  const { fields, append, remove } = useFieldArray({ control, name: "staff" });
  const staff = useWatch({ control, name: "staff" }) as StaffRowInput[] | undefined;
  const grandTotal = calculateGrandTotal(staff ?? []);

  useEffect(() => {
    if (readOnly || !staff) return;

    staff.forEach((row, index) => {
      const calculated = calculateStaffRow(row);
      if (!numericFieldEquals(row.totalHours, calculated.totalHours)) {
        setValue(`staff.${index}.totalHours`, calculated.totalHours, { shouldDirty: true });
      }
      if (!numericFieldEquals(row.totalPay, calculated.totalPay)) {
        setValue(`staff.${index}.totalPay`, calculated.totalPay, { shouldDirty: true });
      }
    });
  }, [staff, setValue, readOnly]);

  return (
    <div className="space-y-4">
      <section className="rounded-lg border border-slate-300 bg-white p-4">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="text-sm">
            <span className="font-semibold">CO NAME:</span> <span>{clientName ?? "—"}</span>
          </div>
          <label className="text-sm">
            <span className="font-semibold">Payroll Date</span>
            <Input className="mt-1" readOnly={readOnly} type="date" {...register("payrollDate")} />
          </label>
          <div className="text-sm">
            <span className="font-semibold">CLIENT NO:</span> <span>{clientNumber ?? "—"}</span>
          </div>
          <div className="text-sm">
            <span className="font-semibold">MONTH:</span>{" "}
            <span>{formatPeriodMonth(periodMonth) || "—"}</span>
          </div>
        </div>
      </section>

      {!readOnly ? (
        <button
          className="rounded bg-slate-700 px-3 py-1 text-sm text-white hover:bg-slate-800"
          onClick={() => append({ ...EMPTY_STAFF_ROW })}
          type="button"
        >
          Add Staff Member
        </button>
      ) : null}

      <div className="overflow-x-auto rounded-lg border border-slate-300 bg-white">
        <table className="min-w-[1200px] w-full border-collapse text-xs">
          <thead>
            <tr>
              <th className="border bg-slate-100 px-2 py-2 text-left">STAFF NAME</th>
              <th className="border bg-slate-100 px-2 py-2 text-left">MONTHLY SALARY</th>
              <th className="border bg-slate-100 px-2 py-2 text-left">CONTRACTUAL HOURS</th>
              <th className="border bg-slate-100 px-2 py-2 text-left">PAY RATE</th>
              <th className="border bg-amber-50 px-2 py-2 text-left">
                HOURS WORKED
                <span className="block font-normal text-amber-800">ENTER HOURS</span>
              </th>
              <th className="border bg-slate-100 px-2 py-2 text-left">HOLIDAY HOURS / PAY</th>
              <th className="border bg-slate-100 px-2 py-2 text-left">OVERTIME</th>
              <th className="border bg-slate-200 px-2 py-2 text-left">
                TOTAL HOURS
                <span className="block font-normal text-slate-600">Don&apos;t fill</span>
              </th>
              <th className="border bg-slate-200 px-2 py-2 text-left">
                TOTAL PAY
                <span className="block font-normal text-slate-600">Don&apos;t fill</span>
              </th>
              <th className="border bg-slate-100 px-2 py-2 text-left">
                IS THERE ANY ADDITIONAL PAY?
              </th>
              <th className="border bg-slate-100 px-2 py-2 text-left">COMMENTS</th>
              {!readOnly ? <th className="border bg-slate-100 px-2 py-2" /> : null}
            </tr>
          </thead>
          <tbody>
            {fields.map((row, index) => (
              <tr key={row.id}>
                <td className="border p-1">
                  <Input
                    className="text-xs"
                    readOnly={readOnly}
                    {...register(`staff.${index}.staffName`)}
                  />
                </td>
                <td className="border p-1">
                  <Input
                    className="text-xs"
                    readOnly={readOnly}
                    step="any"
                    type="number"
                    {...register(`staff.${index}.monthlySalary`)}
                  />
                </td>
                <td className="border p-1">
                  <Input
                    className="text-xs"
                    readOnly={readOnly}
                    {...register(`staff.${index}.contractualHours`)}
                  />
                </td>
                <td className="border p-1">
                  <Input
                    className="text-xs"
                    readOnly={readOnly}
                    step="any"
                    type="number"
                    {...register(`staff.${index}.payRate`)}
                  />
                </td>
                <td className="border bg-amber-50/50 p-1">
                  <Input
                    className="text-xs"
                    readOnly={readOnly}
                    step="any"
                    type="number"
                    {...register(`staff.${index}.hoursWorked`)}
                  />
                </td>
                <td className="border p-1">
                  <Input
                    className="text-xs"
                    readOnly={readOnly}
                    step="any"
                    type="number"
                    {...register(`staff.${index}.holidayHoursPay`)}
                  />
                </td>
                <td className="border p-1">
                  <Input
                    className="text-xs"
                    readOnly={readOnly}
                    step="any"
                    type="number"
                    {...register(`staff.${index}.overtime`)}
                  />
                </td>
                <td className="border bg-slate-50 p-1">
                  <Input
                    className="text-xs"
                    readOnly
                    step="any"
                    type="number"
                    {...register(`staff.${index}.totalHours`)}
                  />
                </td>
                <td className="border bg-slate-50 p-1">
                  <Input
                    className="text-xs"
                    readOnly
                    step="any"
                    type="number"
                    {...register(`staff.${index}.totalPay`)}
                  />
                </td>
                <td className="border p-1">
                  <Input
                    className="text-xs"
                    readOnly={readOnly}
                    step="any"
                    type="number"
                    {...register(`staff.${index}.additionalPay`)}
                  />
                </td>
                <td className="border p-1">
                  <Input
                    className="text-xs"
                    readOnly={readOnly}
                    {...register(`staff.${index}.comments`)}
                  />
                </td>
                {!readOnly ? (
                  <td className="border p-1">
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
            <tr className="bg-slate-50 font-semibold">
              <td className="border p-2" colSpan={8} />
              <td className="border p-2 text-right">{grandTotal.toFixed(2)}</td>
              <td className="border p-2" colSpan={readOnly ? 2 : 3} />
            </tr>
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
