import type { FormDefinition, FormField, RendererType } from "@/types/domain";
import { z } from "zod";

function toZodForField(field: FormField): z.ZodTypeAny {
  if (field.type === "number") {
    let schema = z.coerce.number();
    if (field.validation?.min !== undefined) schema = schema.min(field.validation.min);
    if (field.validation?.max !== undefined) schema = schema.max(field.validation.max);
    return field.required ? schema : schema.optional();
  }

  if (field.type === "checkbox") {
    return field.required ? z.boolean() : z.boolean().optional();
  }

  let stringSchema = z.string();
  if (field.validation?.min !== undefined) stringSchema = stringSchema.min(field.validation.min);
  if (field.validation?.max !== undefined) stringSchema = stringSchema.max(field.validation.max);
  if (field.validation?.pattern) {
    stringSchema = stringSchema.regex(new RegExp(field.validation.pattern));
  }
  if (field.type === "email") stringSchema = stringSchema.email();
  if (field.required) return stringSchema.min(1, `${field.label} is required`);
  return stringSchema.optional();
}

function mapField(field: FormField): z.ZodTypeAny {
  if (field.type === "repeater" && field.repeaterConfig) {
    const shape: Record<string, z.ZodTypeAny> = {};
    field.repeaterConfig.fields.forEach((child) => {
      shape[child.id] = mapField(child);
    });
    let arraySchema = z.array(z.object(shape));
    if (field.repeaterConfig.min !== undefined)
      arraySchema = arraySchema.min(field.repeaterConfig.min);
    if (field.repeaterConfig.max !== undefined)
      arraySchema = arraySchema.max(field.repeaterConfig.max);
    return arraySchema;
  }
  return toZodForField(field);
}

export function buildFormSchema(form: FormDefinition) {
  if (form.rendererType && form.rendererType !== "generic") {
    return buildCustomRendererSchema(form.rendererType);
  }
  const shape: Record<string, z.ZodTypeAny> = {};
  form.sections.forEach((section) => {
    section.fields.forEach((field) => {
      shape[field.id] = mapField(field);
    });
  });
  return z.object(shape);
}

function buildCustomRendererSchema(rendererType: RendererType) {
  switch (rendererType) {
    case "timesheet-v2":
      return z.record(z.string(), z.unknown());
    case "monthly-attendance":
      return z.object({
        employees: z.array(z.record(z.string(), z.unknown())).optional(),
        submittedByName: z.string().optional(),
      });
    case "hours-overtime":
      return z.object({
        entries: z.array(z.record(z.string(), z.unknown())).optional(),
        submittedByName: z.string().optional(),
      });
    case "project-hours":
      return z.object({
        entries: z.array(z.record(z.string(), z.unknown())).optional(),
        submittedByName: z.string().optional(),
      });
    case "monthly-salary":
      return z.object({
        payrollDate: z.string().optional(),
        staff: z.array(z.record(z.string(), z.unknown())).optional(),
        submittedByName: z.string().optional(),
      });
    default:
      return z.record(z.string(), z.unknown());
  }
}

export function buildDefaultValues(form: FormDefinition) {
  if (form.rendererType === "monthly-attendance") {
    return { employees: [{ name: "", days: {} }], submittedByName: "" };
  }
  if (form.rendererType === "hours-overtime") {
    return {
      entries: [{ employeeName: "", regularHours: "", overtimeHours: "" }],
      submittedByName: "",
    };
  }
  if (form.rendererType === "project-hours") {
    return {
      entries: [{ employeeName: "", project: "", hours: "", costCentre: "" }],
      submittedByName: "",
    };
  }
  if (form.rendererType === "monthly-salary") {
    return {
      payrollDate: "",
      staff: [
        {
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
        },
      ],
      submittedByName: "",
    };
  }

  const weekDays = ["Mon", "Tues", "Wed", "Thur", "Fri", "Sat", "Sun"];

  function buildFieldDefault(field: FormField): unknown {
    if (field.type === "repeater") {
      const min = field.repeaterConfig?.min ?? 0;
      return Array.from({ length: min }, (_, index) => {
        const row: Record<string, unknown> = {};
        field.repeaterConfig?.fields.forEach((child) => {
          if (field.id === "days" && child.id === "day") {
            row[child.id] = weekDays[index] ?? `Day ${index + 1}`;
          } else {
            row[child.id] = buildFieldDefault(child);
          }
        });
        return row;
      });
    }
    if (field.defaultValue !== undefined) return field.defaultValue;
    if (field.type === "checkbox") return false;
    if (field.type === "number") return "";
    return "";
  }

  const defaults: Record<string, unknown> = {};
  form.sections.forEach((section) => {
    section.fields.forEach((field) => {
      defaults[field.id] = buildFieldDefault(field);
    });
  });
  return defaults;
}
