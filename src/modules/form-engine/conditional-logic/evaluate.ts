import type { FieldCondition } from "@/types/domain";

export function evaluateConditions(
  conditions: FieldCondition[] | undefined,
  values: Record<string, unknown>,
) {
  if (!conditions?.length) return true;

  return conditions.every((condition) => {
    const current = values[condition.field];
    switch (condition.operator) {
      case "eq":
        return current === condition.value;
      case "neq":
        return current !== condition.value;
      case "in":
        return Array.isArray(condition.value) && condition.value.includes(String(current));
      default:
        return true;
    }
  });
}
