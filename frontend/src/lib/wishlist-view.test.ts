import { describe, it, expect } from "vitest";
import { applyWishlistView, type WishlistFilters } from "./wishlist-view";
import type { WishlistEntry } from "@/types/api";

function item(overrides: Partial<WishlistEntry>): WishlistEntry {
  return {
    id: "p", slug: "p", title: "Product", description: "", priceAmount: 1000, currency: "INR",
    category: "Courses", thumbnailUrl: "/x.svg", fileSizeBytes: 1, createdAt: "2026-01-01T00:00:00Z",
    tagline: null, badge: null, version: "1.0.0", compareAtAmount: null, ratingAverage: 0, ratingCount: 0,
    unlimitedDownloads: false, addedAt: "2026-01-01T00:00:00Z", salesCount: 0, downloadLimit: 5,
    ...overrides,
  };
}

const NONE: WishlistFilters = { search: "", onSaleOnly: false, category: null };

const A = item({ id: "a", title: "Alpha Kit", priceAmount: 3000, ratingAverage: 4.2, ratingCount: 10, addedAt: "2026-01-03T00:00:00Z", category: "Courses", compareAtAmount: 6000 });
const B = item({ id: "b", title: "Beta Pack", priceAmount: 1000, ratingAverage: 4.9, ratingCount: 5, addedAt: "2026-01-01T00:00:00Z", category: "Audio Assets", tagline: "lo-fi loops" });
const C = item({ id: "c", title: "Gamma Set", priceAmount: 2000, ratingAverage: 4.9, ratingCount: 50, addedAt: "2026-01-02T00:00:00Z", category: "Courses" });
const ALL = [A, B, C];
const ids = (list: WishlistEntry[]) => list.map((i) => i.id);

describe("applyWishlistView", () => {
  it("sorts by most recently added by default", () => {
    expect(ids(applyWishlistView(ALL, NONE, "recent"))).toEqual(["a", "c", "b"]);
  });
  it("sorts by price ascending and descending", () => {
    expect(ids(applyWishlistView(ALL, NONE, "price_asc"))).toEqual(["b", "c", "a"]);
    expect(ids(applyWishlistView(ALL, NONE, "price_desc"))).toEqual(["a", "c", "b"]);
  });
  it("sorts by rating, breaking ties by review count", () => {
    expect(ids(applyWishlistView(ALL, NONE, "rating"))).toEqual(["c", "b", "a"]);
  });
  it("searches title and tagline, case-insensitively", () => {
    expect(ids(applyWishlistView(ALL, { ...NONE, search: "ALPHA" }, "recent"))).toEqual(["a"]);
    expect(ids(applyWishlistView(ALL, { ...NONE, search: "lo-fi" }, "recent"))).toEqual(["b"]);
  });
  it("filters to on-sale items only", () => {
    expect(ids(applyWishlistView(ALL, { ...NONE, onSaleOnly: true }, "recent"))).toEqual(["a"]);
  });
  it("filters by category", () => {
    expect(ids(applyWishlistView(ALL, { ...NONE, category: "Courses" }, "price_asc"))).toEqual(["c", "a"]);
  });
  it("combines filters", () => {
    expect(ids(applyWishlistView(ALL, { search: "a", onSaleOnly: true, category: "Courses" }, "recent"))).toEqual(["a"]);
  });
  it("does not mutate the input array", () => {
    const copy = [...ALL];
    applyWishlistView(ALL, NONE, "price_asc");
    expect(ALL).toEqual(copy);
  });
});
