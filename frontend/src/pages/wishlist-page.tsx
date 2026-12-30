import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Bell,
  Check,
  Download,
  Filter,
  Folder,
  Heart,
  Percent,
  Search,
  Share2,
  ShoppingCart,
  SlidersHorizontal,
  Tag,
  X,
} from "lucide-react";
import { ProductBadgePill, PriceRow, RatingLine } from "@/components/product/product-parts";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogCloseButton, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { LinkButton } from "@/components/ui/link-button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { TONE_CLASSES, type Tone } from "@/lib/category-visual";
import { cn } from "@/lib/cn";
import { formatCountPlus, formatPrice } from "@/lib/format";
import { useWishlist } from "@/lib/hooks/use-wishlist";
import { useDocumentTitle } from "@/lib/use-document-title";
import { applyWishlistView, type WishlistSort } from "@/lib/wishlist-view";
import { useCart } from "@/providers/cart-provider";

const SORT_OPTIONS: { value: WishlistSort; label: string }[] = [
  { value: "recent", label: "Recently added" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Top rated" },
];

function Stat({
  icon: Icon,
  tone,
  label,
  value,
  note,
}: {
  icon: typeof Folder;
  tone: Tone;
  label: string;
  value: string;
  note: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full", TONE_CLASSES[tone])}>
        <Icon size={20} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="type-caption text-text-secondary">{label}</p>
        <p className="type-title font-bold text-text-primary text-tabular">{value}</p>
        <p className="type-caption text-text-secondary">{note}</p>
      </div>
    </div>
  );
}

export function WishlistPage() {
  useDocumentTitle("My Wishlist");
  const { items, stats, isLoading, isError, remove, isMutating } = useWishlist();
  const { addItem, isInCart } = useCart();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<WishlistSort>("recent");
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [category, setCategory] = useState<string | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);

  const categories = useMemo(() => [...new Set(items.map((item) => item.category))].sort(), [items]);
  const visible = useMemo(
    () => applyWishlistView(items, { search, onSaleOnly, category }, sort),
    [items, search, onSaleOnly, category, sort]
  );
  const filtersActive = onSaleOnly || category !== null || search.trim() !== "";

  const handleShare = async () => {
    const url = window.location.origin;
    try {
      if (navigator.share) {
        await navigator.share({ title: "CreatorHub", text: "Premium digital products, instant download.", url });
      } else {
        await navigator.clipboard.writeText(url);
        showToast({ variant: "success", title: "Link copied", description: "Store link copied to your clipboard." });
      }
    } catch {
      // The user dismissed the share sheet — nothing to report.
    }
  };

  return (
    <div className="mx-auto max-w-[1024px] px-4 py-6 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-interactive-primary to-interactive-primary-hover text-text-on-accent">
            <Heart size={24} fill="currentColor" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 className="type-heading-lg font-bold text-text-primary">My Wishlist</h1>
            <p className="type-body-small text-text-secondary">Your saved products</p>
          </div>
        </div>
        <Button variant="outline" leadingIcon={<Share2 size={20} />} onClick={handleShare}>
          Share
        </Button>
      </div>

      <section
        aria-label="Wishlist summary"
        className="mt-5 grid grid-cols-2 gap-4 rounded-surface-soft border border-border-default bg-surface-tint p-4 sm:grid-cols-4"
      >
        <Stat icon={Folder} tone="blue" label="Total Items" value={String(stats.totalItems)} note="Saved for later" />
        <Stat icon={Tag} tone="purple" label="Total Value" value={formatPrice(stats.totalValue)} note="Lifetime value" />
        <Stat icon={Percent} tone="green" label="On Sale" value={String(stats.onSale)} note="Great deals!" />
        <Stat icon={Heart} tone="pink" label="Recently Added" value={String(stats.recentlyAdded)} note="New items" />
      </section>

      <div className="mt-4 flex flex-wrap gap-3">
        <div className="min-w-48 flex-1">
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search in wishlist…"
            aria-label="Search your wishlist"
            leadingIcon={<Search size={20} />}
          />
        </div>
        <Button variant="secondary" leadingIcon={<Filter size={20} />} onClick={() => setFilterOpen(true)} className="text-text-link">
          Filter{onSaleOnly || category ? " •" : ""}
        </Button>
        <label className="relative inline-flex">
          <span className="sr-only">Sort wishlist</span>
          <SlidersHorizontal size={20} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" aria-hidden="true" />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as WishlistSort)}
            className="focus-ring h-11 cursor-pointer appearance-none rounded-interactive border border-border-default bg-surface-base pl-10 pr-4 type-body-small font-medium text-text-primary hover:border-border-strong"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-4" aria-live="polite">
        {isLoading ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} variant="rectangular" className="h-44 w-full" />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <AlertCircle size={32} className="text-status-error-icon" />
            <p className="type-title text-text-primary">Couldn't load your wishlist</p>
            <p className="type-body-small text-text-secondary">Please try refreshing the page.</p>
          </div>
        ) : visible.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <Heart size={32} className="text-text-muted" aria-hidden="true" />
            <p className="type-title text-text-primary">{filtersActive ? "No matching products" : "Your wishlist is empty"}</p>
            <p className="type-body-small text-text-secondary">
              {filtersActive ? "Try a different search or filter." : "Tap the heart on any product to save it for later."}
            </p>
            {!filtersActive ? <LinkButton to="/browse" variant="secondary">Browse products</LinkButton> : null}
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {visible.map((product) => {
              const inCart = isInCart(product.id);
              return (
                <li key={product.id}>
                  <Card padding="none" className="p-3">
                    <div className="flex gap-3">
                      <Link
                        to={`/products/${product.slug}`}
                        aria-label={product.title}
                        className="focus-ring relative h-24 w-24 shrink-0 overflow-hidden rounded-surface-tight"
                      >
                        <img src={product.thumbnailUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
                        <span className="absolute left-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-surface-base shadow-xs">
                          <Heart size={16} className="fill-status-error-icon text-status-error-icon" aria-hidden="true" />
                        </span>
                      </Link>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            {product.badge ? <ProductBadgePill badge={product.badge} className="mb-1" /> : null}
                            <Link to={`/products/${product.slug}`} className="focus-ring type-body-small line-clamp-2 rounded-md font-semibold text-text-primary">
                              {product.title}
                            </Link>
                            {product.tagline ? <p className="type-caption truncate text-text-secondary">{product.tagline}</p> : null}
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            isIconOnly
                            aria-label={`Remove ${product.title} from wishlist`}
                            disabled={isMutating}
                            onClick={() => {
                              remove(product.id);
                              showToast({ variant: "info", title: "Removed from wishlist", description: product.title });
                            }}
                          >
                            <X size={20} />
                          </Button>
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <RatingLine average={product.ratingAverage} count={product.ratingCount} />
                          {product.salesCount > 0 ? (
                            <span className="inline-flex items-center gap-1 type-caption text-text-secondary">
                              <Download size={16} aria-hidden="true" />
                              {formatCountPlus(product.salesCount, { upperK: true })} sales
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-surface-tint px-1.5 py-0.5 type-caption font-medium text-text-link">
                            v{product.version}
                          </span>
                          <span className="rounded-md bg-surface-raised-alt px-1.5 py-0.5 type-caption text-text-secondary">
                            {product.unlimitedDownloads
                              ? "Unlimited downloads"
                              : `${product.downloadLimit}/${product.downloadLimit} downloads left`}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border-default pt-3">
                      <PriceRow product={product} discountLabel="percentOff" />
                      {inCart ? (
                        <Button variant="secondary" size="sm" leadingIcon={<Check size={16} />} disabled>
                          In cart
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          leadingIcon={<ShoppingCart size={16} />}
                          onClick={() => {
                            addItem(product);
                            showToast({ variant: "success", title: "Added to cart", description: product.title });
                          }}
                        >
                          Add to Cart
                        </Button>
                      )}
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <section className="mt-6 overflow-hidden rounded-surface-soft border border-border-default bg-gradient-to-br from-surface-tint to-accent-subtle p-5">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-surface-soft bg-surface-base text-interactive-primary">
            <Bell size={32} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="type-title text-text-primary">Prices drop. Don't miss out!</h2>
            <p className="type-body-small mt-1 text-text-secondary">Get notified when items in your wishlist go on sale.</p>
            <Button
              className="mt-3"
              trailingIcon={<ArrowRight size={20} />}
              onClick={() =>
                showToast({
                  variant: "info",
                  title: "Price alerts are coming soon",
                  description: "We'll let you know here as soon as they're available.",
                })
              }
            >
              Enable Price Alerts
            </Button>
          </div>
        </div>
      </section>

      <Dialog open={filterOpen} onClose={() => setFilterOpen(false)}>
        <DialogHeader>
          <DialogTitle>Filter wishlist</DialogTitle>
          <DialogCloseButton />
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <label className="flex min-h-11 cursor-pointer items-center gap-3 type-body text-text-primary">
            <input type="checkbox" checked={onSaleOnly} onChange={(e) => setOnSaleOnly(e.target.checked)} className="focus-ring h-4 w-4" />
            On sale only
          </label>
          <label className="flex flex-col gap-1.5 type-label text-text-primary">
            Category
            <select
              value={category ?? ""}
              onChange={(e) => setCategory(e.target.value || null)}
              className="focus-ring h-11 rounded-interactive border border-border-default bg-surface-base px-4 type-body"
            >
              <option value="">All categories</option>
              {categories.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <DialogFooter>
          <Button
            variant="secondary"
            onClick={() => {
              setOnSaleOnly(false);
              setCategory(null);
            }}
          >
            Reset
          </Button>
          <Button onClick={() => setFilterOpen(false)}>Done</Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
