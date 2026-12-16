export const linearSearch = <T>(
  items: readonly T[],
  predicate: (item: T) => boolean,
): number => items.findIndex(predicate);

/** Binary search over an array already sorted in ascending order by key. */
export const binarySearch = <T, K>(
  items: readonly T[],
  target: K,
  getKey: (item: T) => K,
  compare: (left: K, right: K) => number,
): number => {
  let low = 0;
  let high = items.length - 1;

  while (low <= high) {
    const middle = low + Math.floor((high - low) / 2);
    const comparison = compare(getKey(items[middle]), target);
    if (comparison === 0) return middle;
    if (comparison < 0) low = middle + 1;
    else high = middle - 1;
  }

  return -1;
};

export const compareStrings = (left: string, right: string): number => left.localeCompare(right);

export const compareNumbers = (left: number, right: number): number => left - right;
