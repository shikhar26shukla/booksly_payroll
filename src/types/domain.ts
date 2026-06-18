export type FormStatus = "active" | "draft" | "archived";
export type SubmissionStatus = "draft" | "submitted" | "approved" | "rejected";
export type UserRole = "employee" | "manager" | "admin";

export type FieldType =
  | "text"
  | "email"
  | "number"
  | "date"
  | "select"
  | "multi-select"
  | "checkbox"
  | "radio"
  | "textarea"
  | "file"
  | "signature"
  | "repeater"
  | "section-header";

export interface FieldCondition {
  field: string;
  operator: "eq" | "neq" | "in";
  value: string | number | boolean | string[];
}

export interface FieldOption {
  label: string;
  value: string;
}

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  defaultValue?: string | number | boolean;
  placeholder?: string;
  required?: boolean;
  readOnly?: boolean;
  hint?: string;
  options?: FieldOption[];
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
  conditions?: FieldCondition[];
  layout?: {
    colSpan?: 1 | 2 | 3 | 4;
  };
  repeaterConfig?: {
    min?: number;
    max?: number;
    itemLabel?: string;
    fields: FormField[];
  };
}

export interface FormSection {
  id: string;
  title: string;
  description?: string;
  fields: FormField[];
}

export interface FormDefinition {
  id: string;
  name: string;
  description: string;
  clientId: string;
  clientName: string;
  version: number;
  status: FormStatus;
  sections: FormSection[];
  updatedAt: string;
}

export interface Submission {
  id: string;
  formId: string;
  formVersion: number;
  formName: string;
  clientName: string;
  submittedBy: string;
  submittedAt: string;
  status: SubmissionStatus;
  data: Record<string, unknown>;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  team: string;
  active: boolean;
}
