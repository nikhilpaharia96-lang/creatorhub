import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { wishlistApi } from "@/lib/api/wishlist-api";
import { useAuth } from "@/providers/auth-provider";
import type { WishlistEntry, WishlistStats } from "@/types/api";

export const WISHLIST_QUERY_KEY = ["wishlist"];

const EMPTY_STATS: WishlistStats = { totalItems: 0, totalValue: 0, onSale: 0, recentlyAdded: 0 };
const NO_ITEMS: WishlistEntry[] = [];

/**
 * Wishlist is server state (React Query), so it persists across devices.
 * The query is disabled when logged out — a wishlist has no meaning for an
 * anonymous visitor. Mutations invalidate the query so every heart button
 * and the wishlist page stay in sync.
 */
export function useWishlist() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: WISHLIST_QUERY_KEY,
    queryFn: wishlistApi.list,
    enabled: Boolean(user),
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: WISHLIST_QUERY_KEY });
    void queryClient.invalidateQueries({ queryKey: ["library", "stats"] });
  };

  const addMutation = useMutation({ mutationFn: wishlistApi.add, onSuccess: refresh });
  const removeMutation = useMutation({ mutationFn: wishlistApi.remove, onSuccess: refresh });

  const items = data?.items ?? NO_ITEMS;

  return {
    items,
    stats: data?.stats ?? EMPTY_STATS,
    isLoading,
    isError,
    isWishlisted: (productId: string) => items.some((item) => item.id === productId),
    add: addMutation.mutate,
    remove: removeMutation.mutate,
    isMutating: addMutation.isPending || removeMutation.isPending,
  };
}
