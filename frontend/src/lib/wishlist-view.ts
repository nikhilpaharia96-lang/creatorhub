import type { WishlistEntry } from "@/types/api";

export type WishlistSort = "recent" | "price_asc" | "price_desc" | "rating";

export interface WishlistFilters {
  search: string;
  onSaleOnly: boolean;
  category: string | null;
}

/** Applies search, filters and sorting to the (already fully loaded) wishlist. */
export function applyWishlistView(
  items: WishlistEntry[],
  filters: WishlistFilters,
  sort: WishlistSort
): WishlistEntry[] {
  const term = filters.search.trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (term && !`${item.title} ${item.tagline ?? ""}`.toLowerCase().includes(term)) return false;
    if (filters.onSaleOnly && !(item.compareAtAmount !== null && item.compareAtAmount > item.priceAmount)) return false;
    if (filters.category && item.category !== filters.category) return false;
    return true;
  });

  const sorted = [...filtered];
  switch (sort) {
    case "price_asc":
      sorted.sort((a, b) => a.priceAmount - b.priceAmount);
      break;
    case "price_desc":
      sorted.sort((a, b) => b.priceAmount - a.priceAmount);
      break;
    case "rating":
      sorted.sort((a, b) => b.ratingAverage - a.ratingAverage || b.ratingCount - a.ratingCount);
      break;
    default:
      sorted.sort((a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime());
  }
  return sorted;
}
