import { Star } from "lucide-react";
import { cn } from "@/lib/cn";
import { discountPercent, formatPrice, formatRating } from "@/lib/format";
import type { Product, ProductBadge } from "@/types/api";

const BADGE_CLASSES: Record<ProductBadge, string> = {
  BESTSELLER: "bg-badge-bestseller",
  POPULAR: "bg-badge-popular",
  NEW: "bg-badge-new",
  TRENDING: "bg-badge-trending",
};

export function ProductBadgePill({ badge, className }: { badge: ProductBadge; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 type-caption font-semibold uppercase text-text-on-accent",
        BADGE_CLASSES[badge],
        className
      )}
    >
      {badge}
    </span>
  );
}

type PriceProduct = Pick<Product, "priceAmount" | "compareAtAmount" | "currency">;

/** Current price, struck-through original price and a "-50%" pill. */
export function PriceRow({
  product,
  discountLabel = "percent",
  className,
}: {
  product: PriceProduct;
  discountLabel?: "percent" | "percentOff";
  className?: string;
}) {
  const percent = discountPercent(product.priceAmount, product.compareAtAmount);
  return (
    <div className={cn("flex flex-wrap items-center gap-x-2 gap-y-1", className)}>
      <span className="type-subtitle font-bold text-text-primary text-tabular">
        {formatPrice(product.priceAmount, product.currency)}
      </span>
      {percent !== null && product.compareAtAmount !== null ? (
        <>
          <span className="type-caption text-text-muted line-through text-tabular">
            {formatPrice(product.compareAtAmount, product.currency)}
          </span>
          <span className="rounded-md bg-surface-tint px-1.5 py-0.5 type-caption font-semibold text-text-link text-tabular">
            {discountLabel === "percentOff" ? `-${percent}% OFF` : `-${percent}%`}
          </span>
        </>
      ) : null}
    </div>
  );
}

/** Star, average and review count. Renders nothing until a product has ratings. */
export function RatingLine({
  average,
  count,
  className,
}: {
  average: number;
  count: number;
  className?: string;
}) {
  if (count === 0) return null;
  return (
    <span className={cn("inline-flex items-center gap-1 type-caption text-text-secondary text-tabular", className)}>
      <Star size={16} className="fill-rating-star text-rating-star" aria-hidden="true" />
      <span className="sr-only">Rated </span>
      {formatRating(average)} ({count})
    </span>
  );
}
