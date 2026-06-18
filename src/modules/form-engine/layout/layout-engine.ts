export function getGridClass(colSpan?: number) {
  if (!colSpan || colSpan <= 1) return "md:col-span-1";
  if (colSpan === 2) return "md:col-span-2";
  if (colSpan === 3) return "md:col-span-3";
  return "md:col-span-4";
}
