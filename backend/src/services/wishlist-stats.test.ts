import { describe, it, expect } from "vitest";
import { wishlistStats } from "./wishlist-stats";

const NOW = new Date("2026-03-15T12:00:00Z");
const daysAgo = (n: number) => new Date(NOW.getTime() - n * 86400000);

describe("wishlistStats", () => {
  it("returns zeros for an empty wishlist", () => {
    expect(wishlistStats([], NOW)).toEqual({ totalItems: 0, totalValue: 0, onSale: 0, recentlyAdded: 0 });
  });
  it("sums the current prices", () => {
    const stats = wishlistStats(
      [
        { priceAmount: 149900, compareAtAmount: null, addedAt: daysAgo(30) },
        { priceAmount: 99900, compareAtAmount: null, addedAt: daysAgo(30) },
      ],
      NOW
    );
    expect(stats.totalValue).toBe(249800);
    expect(stats.totalItems).toBe(2);
  });
  it("counts only items priced below their original price as on sale", () => {
    const stats = wishlistStats(
      [
        { priceAmount: 100, compareAtAmount: 200, addedAt: daysAgo(30) },
        { priceAmount: 100, compareAtAmount: 100, addedAt: daysAgo(30) },
        { priceAmount: 100, compareAtAmount: null, addedAt: daysAgo(30) },
      ],
      NOW
    );
    expect(stats.onSale).toBe(1);
  });
  it("counts items added within the last 7 days, inclusive of the boundary", () => {
    const stats = wishlistStats(
      [
        { priceAmount: 1, compareAtAmount: null, addedAt: daysAgo(1) },
        { priceAmount: 1, compareAtAmount: null, addedAt: daysAgo(7) },
        { priceAmount: 1, compareAtAmount: null, addedAt: daysAgo(8) },
      ],
      NOW
    );
    expect(stats.recentlyAdded).toBe(2);
  });
});
