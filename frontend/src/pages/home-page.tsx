import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, ChevronRight, CloudDownload, Headphones, MoreHorizontal, Search, ShieldCheck } from "lucide-react";
import { HeroCarousel } from "@/components/home/hero-carousel";
import { ProductCard } from "@/components/product/product-card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { productApi } from "@/lib/api/catalog-api";
import { categoryVisual, quickCategories, topCategories, TONE_CLASSES } from "@/lib/category-visual";
import { cn } from "@/lib/cn";
import { formatCountPlus } from "@/lib/format";
import { useDocumentTitle } from "@/lib/use-document-title";
import type { ProductBadge, Product } from "@/types/api";

const BADGE_PRIORITY: Record<ProductBadge, number> = { BESTSELLER: 0, POPULAR: 1, NEW: 2, TRENDING: 3 };

/** Badged products first (in badge order), then the rest as returned (newest). */
function pickFeatured(products: Product[], limit: number): Product[] {
  const rank = (p: Product) => (p.badge ? BADGE_PRIORITY[p.badge] : 99);
  return [...products].sort((a, b) => rank(a) - rank(b)).slice(0, limit);
}

const TRUST_ITEMS = [
  { icon: ShieldCheck, label: "Secure Payments" },
  { icon: CloudDownload, label: "Instant Downloads" },
  { icon: BadgeCheck, label: "Creator Friendly" },
  { icon: Headphones, label: "24/7 Support" },
];

const VIEW_ALL_LINK =
  "focus-ring inline-flex items-center gap-1 rounded-md type-body-small font-medium text-text-link";

export function HomePage() {
  useDocumentTitle();
  const navigate = useNavigate();
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");

  // Cmd/Ctrl+K focuses the search box.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: productApi.categories,
    staleTime: 5 * 60 * 1000,
  });
  const featuredQuery = useQuery({
    queryKey: ["products", "home-featured"],
    queryFn: () => productApi.list({ pageSize: 12 }),
  });

  const categories = categoriesQuery.data ?? [];
  const quick = quickCategories(categories, 5);
  const featured = pickFeatured(featuredQuery.data?.data ?? [], 8);
  const popular = topCategories(categories, 4);

  const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const term = query.trim();
    navigate(term ? `/browse?search=${encodeURIComponent(term)}` : "/browse");
  };

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-5 px-4 py-4 sm:px-6 sm:py-6">
      <form role="search" onSubmit={handleSearch}>
        <Input
          ref={searchRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search products, templates…"
          aria-label="Search products"
          leadingIcon={<Search size={20} />}
          trailingIcon={
            <kbd className="rounded-md bg-surface-raised-alt px-2 py-0.5 type-caption text-text-secondary">
              {isMac ? "⌘K" : "Ctrl K"}
            </kbd>
          }
          className="bg-surface-tint pr-20"
        />
      </form>

      <HeroCarousel />

      {/* Category quick links */}
      <nav aria-label="Popular categories" className="rounded-surface-soft border border-border-default bg-surface-base p-2">
        {categoriesQuery.isLoading ? (
          <div className="grid grid-cols-6 gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} variant="rectangular" className="h-20" />
            ))}
          </div>
        ) : (
          <ul className="grid grid-cols-6 gap-1">
            {quick.map((category) => {
              const { icon: Icon, tone } = categoryVisual(category.name);
              return (
                <li key={category.name}>
                  <Link
                    to={`/browse?category=${encodeURIComponent(category.name)}`}
                    className="focus-ring flex flex-col items-center gap-1.5 rounded-interactive p-1 text-center"
                  >
                    <span className={cn("flex h-12 w-12 items-center justify-center rounded-full", TONE_CLASSES[tone])}>
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <span className="type-caption leading-tight text-text-primary">{category.name}</span>
                  </Link>
                </li>
              );
            })}
            <li>
              <Link to="/categories" className="focus-ring flex flex-col items-center gap-1.5 rounded-interactive p-1 text-center">
                <span className={cn("flex h-12 w-12 items-center justify-center rounded-full", TONE_CLASSES.slate)}>
                  <MoreHorizontal size={20} aria-hidden="true" />
                </span>
                <span className="type-caption leading-tight text-text-primary">More</span>
              </Link>
            </li>
          </ul>
        )}
      </nav>

      {/* Featured products */}
      <section aria-labelledby="featured-heading">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="featured-heading" className="type-title font-bold text-text-primary">
            Featured Products
          </h2>
          <Link to="/browse" className={VIEW_ALL_LINK}>
            View All <ChevronRight size={16} aria-hidden="true" />
          </Link>
        </div>

        {featuredQuery.isLoading ? (
          <div className="flex gap-3 overflow-hidden">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} variant="rectangular" className="h-64 w-44 shrink-0" />
            ))}
          </div>
        ) : featuredQuery.isError ? (
          <p className="type-body-small text-status-error-text">Couldn't load products. Please refresh the page.</p>
        ) : featured.length === 0 ? (
          <p className="type-body-small text-text-secondary">No products yet. Check back soon.</p>
        ) : (
          <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0">
            {featured.map((product) => (
              <li key={product.id} className="w-44 shrink-0 snap-start md:w-auto">
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Trust strip */}
      <ul className="grid grid-cols-2 gap-3 rounded-surface-soft border border-border-default bg-surface-tint p-4 sm:grid-cols-4">
        {TRUST_ITEMS.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-3">
            <Icon size={32} className="shrink-0 text-interactive-primary" aria-hidden="true" />
            <span className="type-body-small font-medium text-text-primary">{label}</span>
          </li>
        ))}
      </ul>

      {/* Top categories */}
      {popular.length > 0 ? (
        <section aria-labelledby="top-categories-heading">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="top-categories-heading" className="type-title font-bold text-text-primary">
              Top Categories
            </h2>
            <Link to="/categories" className={VIEW_ALL_LINK}>
              View All <ChevronRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {popular.map((category) => {
              const { icon: Icon, tone } = categoryVisual(category.name);
              return (
                <li key={category.name}>
                  <Link
                    to={`/browse?category=${encodeURIComponent(category.name)}`}
                    className="focus-ring motion-feedback flex h-full flex-col gap-3 rounded-surface-soft border border-border-default bg-surface-raised p-4 shadow-xs hover:shadow-sm"
                  >
                    <span className={cn("flex h-12 w-12 items-center justify-center rounded-interactive", TONE_CLASSES[tone])}>
                      <Icon size={24} aria-hidden="true" />
                    </span>
                    <span>
                      <span className="type-body-small block font-semibold text-text-primary">{category.name}</span>
                      <span className="type-caption block text-text-secondary">
                        {formatCountPlus(category.count)} Products
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
