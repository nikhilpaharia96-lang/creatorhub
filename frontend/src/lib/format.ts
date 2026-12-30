/**
 * Formats a paise amount as an INR display string, e.g. 149900 -> "₹1,499".
 * Amounts are always stored/transmitted as integer paise (smallest
 * currency unit) per the backend schema — never floats.
 */
export function formatPrice(amountInPaise: number, currency: string = "INR"): string {
  const amount = amountInPaise / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

/**
 * Compact "1.2k+" style count used for catalog sizes and sales figures.
 * Below 1,000 the exact number is shown with a "+".
 */
export function formatCountPlus(count: number, options: { upperK?: boolean } = {}): string {
  if (count < 1000) return `${count}+`;
  const thousands = (Math.floor(count / 100) / 10).toString().replace(/\.0$/, "");
  return `${thousands}${options.upperK ? "K" : "k"}+`;
}

/**
 * Whole-number percentage discount between a current price and an original
 * ("compare at") price, or null when there is no genuine discount.
 */
export function discountPercent(priceAmount: number, compareAtAmount: number | null): number | null {
  if (compareAtAmount === null || compareAtAmount <= priceAmount) return null;
  return Math.round(((compareAtAmount - priceAmount) / compareAtAmount) * 100);
}

/** "24 May 2024" */
export function formatLongDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** Rating with one decimal, e.g. 4.9. */
export function formatRating(average: number): string {
  return average.toFixed(1);
}

/** 1-based "Showing {from} to {to} of {total}" range for a page. */
export function showingRange(page: number, pageSize: number, total: number): { from: number; to: number } {
  if (total === 0) return { from: 0, to: 0 };
  const from = (page - 1) * pageSize + 1;
  return { from, to: Math.min(page * pageSize, total) };
}
