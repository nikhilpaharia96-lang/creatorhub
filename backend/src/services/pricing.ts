/**
 * A "compare at" (struck-through, original) price is only meaningful
 * when it is higher than the current price. Absent values are fine.
 */
export function isValidCompareAt(
  priceAmount: number,
  compareAtAmount: number | null | undefined
): boolean {
  return compareAtAmount === null || compareAtAmount === undefined || compareAtAmount > priceAmount;
}
