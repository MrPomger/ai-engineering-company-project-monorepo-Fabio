export type SortDirection = "asc" | "desc";

export interface SortCriterion<T> {
  key: keyof T;
  direction: SortDirection;
}

export const filterItems = <T>(items: readonly T[], predicate: (item: T) => boolean): T[] =>
  items.filter(predicate);

const compareValues = (left: unknown, right: unknown): number => {
  if (left === right) return 0;
  if (left === null || left === undefined) return -1;
  if (right === null || right === undefined) return 1;
  if (typeof left === "number" && typeof right === "number") return left - right;
  if (typeof left === "string" && typeof right === "string") return left.localeCompare(right);
  if (typeof left === "boolean" && typeof right === "boolean") return Number(left) - Number(right);
  return String(left).localeCompare(String(right));
};

export const sortItems = <T>(
  items: readonly T[],
  key: keyof T,
  direction: SortDirection = "asc",
): T[] => sortItemsBy(items, [{ key, direction }]);

export const sortItemsBy = <T>(items: readonly T[], criteria: readonly SortCriterion<T>[]): T[] =>
  [...items].sort((left, right) => {
    for (const criterion of criteria) {
      const comparison = compareValues(left[criterion.key], right[criterion.key]);
      if (comparison !== 0) return criterion.direction === "asc" ? comparison : -comparison;
    }
    return 0;
  });

export const findItem = <T>(items: readonly T[], predicate: (item: T) => boolean): T | undefined =>
  items.find(predicate);

export const groupBy = <T, K extends PropertyKey>(
  items: readonly T[],
  getKey: (item: T) => K,
): Map<K, T[]> => {
  const groups = new Map<K, T[]>();
  for (const item of items) {
    const key = getKey(item);
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  }
  return groups;
};
