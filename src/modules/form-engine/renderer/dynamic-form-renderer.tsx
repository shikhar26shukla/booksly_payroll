"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { evaluateConditions } from "@/modules/form-engine/conditional-logic/evaluate";
import { HoursOvertimeRenderer } from "@/modules/form-engine/renderer/hours-overtime-renderer";
import { MonthlySalaryRenderer } from "@/modules/form-engine/renderer/monthly-salary-renderer";
import { MonthlyAttendanceRenderer } from "@/modules/form-engine/renderer/monthly-attendance-renderer";
import { ProjectHoursRenderer } from "@/modules/form-engine/renderer/project-hours-renderer";
import {
  buildDefaultValues,
  buildFormSchema,
} from "@/modules/form-engine/schema-mapper/schema-mapper";
import { calculateStaffRow, type StaffRowInput } from "@/lib/monthly-salary-calc";
import type { FormDefinition, FormField } from "@/types/domain";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  useFieldArray,
  useForm,
  type Control,
  type FieldValues,
  type UseFormRegister,
} from "react-hook-form";

function FieldRenderer({
  field,
  formValues,
  register,
  pathPrefix = "",
}: {
  field: FormField;
  formValues: Record<string, unknown>;
  register: ReturnType<typeof useForm>["register"];
  pathPrefix?: string;
}) {
  if (!evaluateConditions(field.conditions, formValues)) return null;
  const name = pathPrefix ? `${pathPrefix}.${field.id}` : field.id;

  if (field.type === "section-header") {
    return <h3 className="col-span-4 text-base font-semibold">{field.label}</h3>;
  }

  if (field.type === "textarea") {
    return (
      <label className="block space-y-1">
        <span className="text-sm font-medium">{field.label}</span>
        <Textarea {...register(name)} />
      </label>
    );
  }

  if (field.type === "select" || field.type === "radio") {
    return (
      <label className="block space-y-1">
        <span className="text-sm font-medium">{field.label}</span>
        <select className="w-full rounded-md border px-3 py-2" {...register(name)}>
          <option value="">Select...</option>
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    );
  }

  if (field.type === "signature") {
    return (
      <div className="rounded-md border border-dashed p-4 text-xs text-slate-500">
        Signature capture placeholder
      </div>
    );
  }

  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium">{field.label}</span>
      <Input placeholder={field.placeholder} readOnly={field.readOnly} {...register(name)} />
    </label>
  );
}

function RepeaterField({
  field,
  control,
  register,
  watch,
}: {
  field: FormField;
  control: ReturnType<typeof useForm>["control"];
  register: ReturnType<typeof useForm>["register"];
  watch: ReturnType<typeof useForm>["watch"];
}) {
  const { fields, append, remove } = useFieldArray({ control, name: field.id });
  const isFixedCount =
    typeof field.repeaterConfig?.min === "number" &&
    typeof field.repeaterConfig?.max === "number" &&
    field.repeaterConfig.min === field.repeaterConfig.max;

  return (
    <div className="space-y-3 rounded-lg border border-slate-200 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">{field.label}</h3>
        {!isFixedCount ? (
          <Button
            className="bg-slate-700 px-3 py-1 text-xs hover:bg-slate-800"
            onClick={() => append({})}
            type="button"
          >
            Add {field.repeaterConfig?.itemLabel ?? "item"}
          </Button>
        ) : null}
      </div>
      {fields.map((row, rowIndex) => (
        <div className="space-y-3 rounded-md border bg-slate-50 p-3" key={row.id}>
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-700">
              {String(watch(`${field.id}.${rowIndex}.day`) || `Day ${rowIndex + 1}`)}
            </p>
            {!isFixedCount ? (
              <button
                className="text-xs text-red-600"
                onClick={() => remove(rowIndex)}
                type="button"
              >
                Remove
              </button>
            ) : null}
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {field.repeaterConfig?.fields.map((child) => (
              <FieldRenderer
                field={child}
                formValues={watch()}
                key={child.id}
                pathPrefix={`${field.id}.${rowIndex}`}
                register={register}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function TimesheetV2DayRows({
  control,
  register,
  readOnly,
}: {
  control: ReturnType<typeof useForm>["control"];
  register: ReturnType<typeof useForm>["register"];
  readOnly: boolean;
}) {
  const { fields: dayFields } = useFieldArray({ control, name: "days" });

  return (
    <div className="space-y-4">
      {dayFields.map((dayRow, dayIndex) => (
        <TimesheetV2LineRows
          control={control}
          dayIndex={dayIndex}
          key={dayRow.id}
          readOnly={readOnly}
          register={register}
        />
      ))}
    </div>
  );
}

function TimesheetV2HeaderCell({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <th
      className={`border border-slate-300 bg-slate-100 px-1 py-2 text-center text-[10px] font-semibold leading-tight text-slate-800 ${className}`}
    >
      {children}
    </th>
  );
}

function TimesheetV2LineRows({
  control,
  dayIndex,
  register,
  readOnly,
}: {
  control: ReturnType<typeof useForm>["control"];
  dayIndex: number;
  register: ReturnType<typeof useForm>["register"];
  readOnly: boolean;
}) {
  const { fields: lineFields } = useFieldArray({
    control,
    name: `days.${dayIndex}.lines`,
  });

  const lineCount = lineFields.length || 6;

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-300 bg-white">
      <table className="min-w-[1100px] w-full border-collapse text-xs">
        <thead>
          <tr>
            <TimesheetV2HeaderCell>DATE</TimesheetV2HeaderCell>
            <TimesheetV2HeaderCell>Client</TimesheetV2HeaderCell>
            <TimesheetV2HeaderCell>
              Time left home/
              <br />
              yard
            </TimesheetV2HeaderCell>
            <TimesheetV2HeaderCell>Time arrived on site</TimesheetV2HeaderCell>
            <TimesheetV2HeaderCell>Time left site</TimesheetV2HeaderCell>
            <TimesheetV2HeaderCell>Time arrived home</TimesheetV2HeaderCell>
            <TimesheetV2HeaderCell>Client</TimesheetV2HeaderCell>
            <TimesheetV2HeaderCell>
              Time left home/
              <br />
              yard
            </TimesheetV2HeaderCell>
            <TimesheetV2HeaderCell>Time on site</TimesheetV2HeaderCell>
            <TimesheetV2HeaderCell>Time left site</TimesheetV2HeaderCell>
            <TimesheetV2HeaderCell>Time arrived home</TimesheetV2HeaderCell>
            <TimesheetV2HeaderCell>Total Hours Travelled</TimesheetV2HeaderCell>
            <TimesheetV2HeaderCell>Total Hours Worked (Excluding Breaks)</TimesheetV2HeaderCell>
          </tr>
        </thead>
        <tbody>
          {lineFields.map((lineRow, lineIndex) => {
            const base = `days.${dayIndex}.lines.${lineIndex}`;

            return (
              <tr key={lineRow.id}>
                {lineIndex === 0 ? (
                  <td
                    className="border border-slate-200 p-1 align-middle text-center font-semibold"
                    rowSpan={lineCount}
                  >
                    <Input
                      className="text-center text-xs font-semibold"
                      readOnly
                      {...register(`days.${dayIndex}.day`)}
                    />
                  </td>
                ) : null}
                <td className="border border-slate-200 p-1">
                  <Input readOnly={readOnly} {...register(`${base}.clientLeft`)} />
                </td>
                <td className="border border-slate-200 p-1">
                  <Input readOnly={readOnly} {...register(`${base}.timeLeftHomeYardLeft`)} />
                </td>
                <td className="border border-slate-200 p-1">
                  <Input readOnly={readOnly} {...register(`${base}.timeArrivedOnSiteLeft`)} />
                </td>
                <td className="border border-slate-200 p-1">
                  <Input readOnly={readOnly} {...register(`${base}.timeLeftSiteLeft`)} />
                </td>
                <td className="border border-slate-200 p-1">
                  <Input readOnly={readOnly} {...register(`${base}.timeArrivedHomeLeft`)} />
                </td>
                <td className="border border-slate-200 p-1">
                  <Input readOnly={readOnly} {...register(`${base}.clientRight`)} />
                </td>
                <td className="border border-slate-200 p-1">
                  <Input readOnly={readOnly} {...register(`${base}.timeLeftHomeYardRight`)} />
                </td>
                <td className="border border-slate-200 p-1">
                  <Input readOnly={readOnly} {...register(`${base}.timeOnSiteRight`)} />
                </td>
                <td className="border border-slate-200 p-1">
                  <Input readOnly={readOnly} {...register(`${base}.timeLeftSiteRight`)} />
                </td>
                <td className="border border-slate-200 p-1">
                  <Input readOnly={readOnly} {...register(`${base}.timeArrivedHomeRight`)} />
                </td>
                {lineIndex === 0 ? (
                  <>
                    <td className="border border-slate-200 p-1 align-middle" rowSpan={lineCount}>
                      <Input
                        readOnly={readOnly}
                        {...register(`days.${dayIndex}.totalHoursTravelled`)}
                      />
                    </td>
                    <td className="border border-slate-200 p-1 align-middle" rowSpan={lineCount}>
                      <Input
                        readOnly={readOnly}
                        {...register(`days.${dayIndex}.totalHoursWorked`)}
                      />
                    </td>
                  </>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function TimesheetV2Renderer({
  register,
  control,
  readOnly,
}: {
  register: ReturnType<typeof useForm>["register"];
  control: ReturnType<typeof useForm>["control"];
  readOnly: boolean;
}) {
  return (
    <div className="space-y-4">
      <section className="rounded-lg border border-slate-300 bg-white p-4">
        <div className="mb-3 grid gap-3 md:grid-cols-5">
          <div className="md:col-span-2">
            <h2 className="rounded border border-slate-800 p-2 text-center text-3xl font-black tracking-wide">
              TIMESHEET
            </h2>
          </div>
          <div className="md:col-span-3 grid gap-2 md:grid-cols-2">
            <label className="text-xs font-semibold">
              Week Ending
              <Input readOnly={readOnly} type="date" {...register("weekEnding")} />
            </label>
            <label className="text-xs font-semibold">
              Name
              <Input readOnly={readOnly} {...register("employeeName")} />
            </label>
            <label className="text-xs font-semibold">
              Trade
              <Input readOnly={readOnly} {...register("trade")} />
            </label>
            <label className="text-xs font-semibold">
              Vehicle Reg
              <Input readOnly={readOnly} {...register("vehicleReg")} />
            </label>
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-4">
          <label className="text-xs font-semibold">
            Mileage
            <Input readOnly={readOnly} {...register("mileage")} />
          </label>
          <div className="md:col-span-3 rounded border border-slate-200 p-2 text-xs text-slate-600">
            ALL BOXES MUST BE COMPLETED OR TIMESHEET WILL BE REJECTED.
          </div>
        </div>
      </section>

      <TimesheetV2DayRows control={control} readOnly={readOnly} register={register} />

      <section className="grid gap-4 rounded-lg border border-slate-300 bg-white p-4 md:grid-cols-3">
        <label className="md:col-span-2 text-xs font-semibold">
          Expenses (Please give details e.g fuel or materials)
          <Textarea readOnly={readOnly} rows={3} {...register("expenses")} />
        </label>
        <label className="text-xs font-semibold">
          Employee Comments
          <Textarea readOnly={readOnly} rows={3} {...register("employeeComments")} />
        </label>
      </section>

      <section className="grid gap-4 rounded-lg border border-slate-300 bg-white p-4 md:grid-cols-4">
        <label className="text-xs font-semibold">
          Standard Rate
          <Input readOnly={readOnly} {...register("standardRate")} />
        </label>
        <label className="text-xs font-semibold">
          Overtime @ 1.5
          <Input readOnly={readOnly} {...register("overtimeRate15")} />
        </label>
        <label className="text-xs font-semibold">
          Overtime @ 2.0
          <Input readOnly={readOnly} {...register("overtimeRate20")} />
        </label>
        <label className="text-xs font-semibold">
          Night Rate @ 1 + £2.50
          <Input readOnly={readOnly} {...register("nightRate")} />
        </label>
        <label className="text-xs font-semibold">
          Total Hours
          <Input readOnly={readOnly} {...register("totalHours")} />
        </label>
        <label className="md:col-span-3 text-xs font-semibold">
          For Office Use Only
          <Textarea disabled rows={2} {...register("officeUseOnlyTotals")} />
        </label>
      </section>
    </div>
  );
}

export function DynamicFormRenderer({
  form,
  readOnly = false,
  onSubmit,
  initialValues,
  periodMonth,
  clientName,
  clientNumber,
  submitLabel = "Submit Form",
}: {
  form: FormDefinition;
  readOnly?: boolean;
  onSubmit?: (values: Record<string, unknown>) => void;
  initialValues?: Record<string, unknown>;
  periodMonth?: string;
  clientName?: string;
  clientNumber?: string;
  submitLabel?: string;
}) {
  const rendererType =
    form.rendererType ?? (form.id === "employee-timesheet-v2" ? "timesheet-v2" : "generic");
  const schema = buildFormSchema({ ...form, rendererType });
  const methods = useForm({
    resolver: zodResolver(schema),
    defaultValues: initialValues ?? buildDefaultValues({ ...form, rendererType }),
  });
  const { handleSubmit, register, control, watch, setValue } = methods;
  const typedControl = control as Control<FieldValues>;
  const typedRegister = register as UseFormRegister<FieldValues>;
  // eslint-disable-next-line react-hooks/incompatible-library -- RHF watch() is not React Compiler-compatible
  const formValues = watch();

  function renderBody() {
    switch (rendererType) {
      case "timesheet-v2":
        return (
          <TimesheetV2Renderer
            control={typedControl}
            readOnly={readOnly}
            register={typedRegister}
          />
        );
      case "monthly-attendance":
        return (
          <MonthlyAttendanceRenderer
            control={typedControl}
            periodMonth={periodMonth}
            readOnly={readOnly}
            register={typedRegister}
          />
        );
      case "hours-overtime":
        return (
          <HoursOvertimeRenderer
            control={typedControl}
            readOnly={readOnly}
            register={typedRegister}
          />
        );
      case "project-hours":
        return (
          <ProjectHoursRenderer
            control={typedControl}
            readOnly={readOnly}
            register={typedRegister}
          />
        );
      case "monthly-salary":
        return (
          <MonthlySalaryRenderer
            clientName={clientName ?? form.clientName}
            clientNumber={clientNumber ?? form.clientId}
            control={typedControl}
            periodMonth={periodMonth}
            readOnly={readOnly}
            register={typedRegister}
            setValue={setValue}
          />
        );
      default:
        return form.sections.map((section) => (
          <section className="rounded-lg border border-slate-200 bg-white p-5" key={section.id}>
            <h2 className="mb-1 text-lg font-semibold">{section.title}</h2>
            {section.description ? (
              <p className="mb-3 text-sm text-slate-600">{section.description}</p>
            ) : null}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {section.fields.map((field) =>
                field.type === "repeater" ? (
                  <div className="md:col-span-2" key={field.id}>
                    <RepeaterField
                      control={control}
                      field={field}
                      register={register}
                      watch={watch}
                    />
                  </div>
                ) : (
                  <FieldRenderer
                    field={field}
                    formValues={formValues}
                    key={field.id}
                    register={register}
                  />
                ),
              )}
            </div>
          </section>
        ));
    }
  }

  function handleFormSubmit(values: Record<string, unknown>) {
    if (rendererType === "monthly-salary" && Array.isArray(values.staff)) {
      onSubmit?.({
        ...values,
        staff: (values.staff as StaffRowInput[]).map(calculateStaffRow),
      });
      return;
    }
    onSubmit?.(values);
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit(handleFormSubmit)}>
      {renderBody()}
      {!readOnly ? <Button type="submit">{submitLabel}</Button> : null}
    </form>
  );
}
