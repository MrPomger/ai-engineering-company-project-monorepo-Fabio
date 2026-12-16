import { groupBy } from "./collections.js";

export interface NumericSummary {
  count: number;
  sum: number;
  minimum: number | undefined;
  maximum: number | undefined;
  average: number | undefined;
}

export const countByCategory = <T, K extends PropertyKey>(
  items: readonly T[],
  getCategory: (item: T) => K,
): Map<K, number> => {
  const counts = new Map<K, number>();
  for (const item of items) {
    const category = getCategory(item);
    counts.set(category, (counts.get(category) ?? 0) + 1);
  }
  return counts;
};

export const sumBy = <T>(items: readonly T[], getValue: (item: T) => number): number =>
  items.reduce((sum, item) => sum + getValue(item), 0);

export const summarizeNumbers = (values: readonly number[]): NumericSummary => {
  if (values.length === 0) {
    return { count: 0, sum: 0, minimum: undefined, maximum: undefined, average: undefined };
  }

  const sum = values.reduce((total, value) => total + value, 0);
  return {
    count: values.length,
    sum,
    minimum: Math.min(...values),
    maximum: Math.max(...values),
    average: sum / values.length,
  };
};

export const summarizeBy = <T>(items: readonly T[], getValue: (item: T) => number): NumericSummary =>
  summarizeNumbers(items.map(getValue));

export const summarizeByCategory = <T, K extends PropertyKey>(
  items: readonly T[],
  getCategory: (item: T) => K,
  getValue: (item: T) => number,
): Map<K, NumericSummary> => {
  const groupedItems = groupBy(items, getCategory);
  return new Map(
    Array.from(groupedItems, ([category, categoryItems]) => [
      category,
      summarizeBy(categoryItems, getValue),
    ]),
  );
};
