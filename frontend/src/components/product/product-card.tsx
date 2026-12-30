import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { useWishlist } from "@/lib/hooks/use-wishlist";
import { useAuth } from "@/providers/auth-provider";
import { cn } from "@/lib/cn";
import type { Product } from "@/types/api";
import { PriceRow, ProductBadgePill, RatingLine } from "./product-parts";

export function ProductCard({ product, className }: { product: Product; className?: string }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { isWishlisted, add, remove, isMutating } = useWishlist();
  const wishlisted = isWishlisted(product.id);

  const handleToggleWishlist = (event: React.MouseEvent) => {
    // The whole card is a link; the heart must not trigger navigation.
    event.preventDefault();
    event.stopPropagation();
    if (!user) {
      showToast({ variant: "info", title: "Sign in to save products", description: "Create an account to build your wishlist." });
      return;
    }
    if (wishlisted) remove(product.id);
    else add(product.id);
  };

  return (
    <Link to={`/products/${product.slug}`} className={cn("block h-full rounded-surface-soft focus-ring", className)}>
      <Card padding="none" isInteractive className="flex h-full flex-col overflow-hidden">
        <div className="relative aspect-[4/3] overflow-hidden bg-surface-subtle">
          <img src={product.thumbnailUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
          {product.badge ? <ProductBadgePill badge={product.badge} className="absolute left-2 top-2" /> : null}
          <button
            type="button"
            onClick={handleToggleWishlist}
            disabled={isMutating}
            aria-pressed={wishlisted}
            aria-label={wishlisted ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`}
            className="focus-ring motion-feedback absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-surface-base text-text-primary shadow-xs hover:text-status-error-icon disabled:opacity-60"
          >
            <Heart
              size={20}
              className={wishlisted ? "fill-status-error-icon text-status-error-icon" : ""}
              aria-hidden="true"
            />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-1 p-3">
          <h3 className="type-body-small line-clamp-2 font-semibold text-text-primary">{product.title}</h3>
          {product.tagline ? (
            <p className="type-caption line-clamp-1 text-text-secondary">{product.tagline}</p>
          ) : null}
          <PriceRow product={product} className="mt-auto pt-2" />
          <RatingLine average={product.ratingAverage} count={product.ratingCount} />
        </div>
      </Card>
    </Link>
  );
}
