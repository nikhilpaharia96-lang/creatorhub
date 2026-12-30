export interface WishlistStatsInput {
  priceAmount: number;
  compareAtAmount: number | null;
  addedAt: Date;
}

export interface WishlistStats {
  totalItems: number;
  /** Sum of current prices, in paise. */
  totalValue: number;
  /** Items whose current price is below their original price. */
  onSale: number;
  /** Items added within the last 7 days. */
  recentlyAdded: number;
}

const RECENT_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

export function wishlistStats(items: WishlistStatsInput[], now: Date = new Date()): WishlistStats {
  const recentCutoff = now.getTime() - RECENT_WINDOW_MS;
  return {
    totalItems: items.length,
    totalValue: items.reduce((sum, item) => sum + item.priceAmount, 0),
    onSale: items.filter((i) => i.compareAtAmount !== null && i.compareAtAmount > i.priceAmount).length,
    recentlyAdded: items.filter((i) => i.addedAt.getTime() >= recentCutoff).length,
  };
}
