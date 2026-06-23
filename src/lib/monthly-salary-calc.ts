export type StaffRowInput = {
  staffName?: string;
  monthlySalary?: string | number;
  contractualHours?: string;
  payRate?: string | number;
  hoursWorked?: string | number;
  holidayHoursPay?: string | number;
  overtime?: string | number;
  totalHours?: string | number;
  totalPay?: string | number;
  additionalPay?: string | number;
  comments?: string;
};

export function parseNumeric(value: unknown): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export function calculateStaffRow<T extends StaffRowInput>(
  row: T,
): T & { totalHours: number; totalPay: number } {
  const hoursWorked = parseNumeric(row.hoursWorked);
  const holidayHoursPay = parseNumeric(row.holidayHoursPay);
  const overtime = parseNumeric(row.overtime);
  const totalHours = hoursWorked + holidayHoursPay + overtime;

  const totalPay =
    parseNumeric(row.monthlySalary) * parseNumeric(row.payRate) +
    holidayHoursPay +
    overtime +
    parseNumeric(row.additionalPay);

  return { ...row, totalHours, totalPay };
}

export function calculateGrandTotal(staff: StaffRowInput[]): number {
  return staff.reduce((sum, row) => sum + calculateStaffRow(row).totalPay, 0);
}

export function numericFieldEquals(value: unknown, expected: number): boolean {
  return parseNumeric(value) === expected;
}
