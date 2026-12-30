import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, ChevronLeft, ChevronRight, Search, SearchX } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { productApi, type ProductListParams } from "@/lib/api/catalog-api";
import { sortCategories } from "@/lib/category-visual";
import { useDocumentTitle } from "@/lib/use-document-title";

type Sort = NonNullable<ProductListParams["sort"]>;

const SORT_OPTIONS: { value: Sort; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

const PAGE_SIZE = 24;

/**
 * Full catalog. Search text and category live in the URL (?search=&category=)
 * so links from the home page / categories page work and results can be
 * shared or bookmarked; sort, price range and page stay local.
 */
export function CatalogPage() {
  useDocumentTitle("Browse");
  const [params, setParams] = useSearchParams();
  const category = params.get("category") ?? undefined;
  const urlSearch = params.get("search") ?? "";

  const [search, setSearch] = useState(urlSearch);
  const [sort, setSort] = useState<Sort>("newest");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [page, setPage] = useState(1);

  // Push the (debounced) search box value into the URL.
  useEffect(() => {
    const timer = setTimeout(() => {
      const term = search.trim();
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          if (term) next.set("search", term);
          else next.delete("search");
          return next;
        },
        { replace: true }
      );
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search, setParams]);

  const selectCategory = (name: string | undefined) => {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      if (name) next.set("category", name);
      else next.delete("category");
      return next;
    });
    setPage(1);
  };

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: productApi.categories,
    staleTime: 5 * 60 * 1000,
  });

  // Prices are typed in rupees; the API works in paise.
  const minPricePaise = minPrice ? Math.round(Number(minPrice) * 100) : undefined;
  const maxPricePaise = maxPrice ? Math.round(Number(maxPrice) * 100) : undefined;

  const { data, isLoading, isError } = useQuery({
    queryKey: ["products", { search: urlSearch, category, sort, minPricePaise, maxPricePaise, page }],
    queryFn: () =>
      productApi.list({
        search: urlSearch || undefined,
        category,
        sort,
        minPrice: minPricePaise,
        maxPrice: maxPricePaise,
        page,
        pageSize: PAGE_SIZE,
      }),
  });

  const categories = sortCategories(categoriesQuery.data ?? []);
  const totalPages = data?.meta?.totalPages ?? 1;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6">
      <h1 className="type-heading-xl font-bold text-text-primary">{category ?? "Browse products"}</h1>
      <p className="type-body mt-1 text-text-secondary">
        Templates, workflows, presets, and more — ready to download instantly.
      </p>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <div className="max-w-md flex-1">
          <Input
            type="search"
            placeholder="Search products…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search products"
            leadingIcon={<Search size={20} />}
          />
        </div>
        <div className="flex gap-2">
          <Input
            placeholder="Min ₹"
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setPage(1);
            }}
            aria-label="Minimum price in rupees"
            className="w-24"
          />
          <Input
            placeholder="Max ₹"
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            aria-label="Maximum price in rupees"
            className="w-24"
          />
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as Sort);
              setPage(1);
            }}
            aria-label="Sort by"
            className="focus-ring h-11 rounded-interactive border border-border-default bg-surface-base px-3 type-body-small"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {categories.length > 0 ? (
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by category">
          <button type="button" onClick={() => selectCategory(undefined)} className="focus-ring shrink-0 rounded-full" aria-pressed={!category}>
            <Badge variant={!category ? "brand" : "neutral"} size="md" className="cursor-pointer">
              All
            </Badge>
          </button>
          {categories.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => selectCategory(c.name)}
              className="focus-ring shrink-0 rounded-full"
              aria-pressed={category === c.name}
            >
              <Badge variant={category === c.name ? "brand" : "neutral"} size="md" className="cursor-pointer whitespace-nowrap">
                {c.name}
              </Badge>
            </button>
          ))}
        </div>
      ) : null}

      <div className="mt-5">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} variant="rectangular" className="h-64" />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <AlertCircle size={32} className="text-status-error-icon" />
            <p className="type-title text-text-primary">Couldn't load products</p>
            <p className="type-body-small text-text-secondary">Please try refreshing the page.</p>
          </div>
        ) : data && data.data.length > 0 ? (
          <>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {data.data.map((product) => (
                <li key={product.id}>
                  <ProductCard product={product} />
                </li>
              ))}
            </ul>

            {totalPages > 1 ? (
              <div className="mt-8 flex items-center justify-center gap-3">
                <Button variant="secondary" size="sm" isIconOnly aria-label="Previous page" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                  <ChevronLeft size={20} />
                </Button>
                <span className="type-body-small text-text-secondary text-tabular">
                  Page {page} of {totalPages}
                </span>
                <Button variant="secondary" size="sm" isIconOnly aria-label="Next page" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
                  <ChevronRight size={20} />
                </Button>
              </div>
            ) : null}
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <SearchX size={32} className="text-text-muted" />
            <p className="type-title text-text-primary">No products found</p>
            <p className="type-body-small text-text-secondary">Try a different search term or filter.</p>
          </div>
        )}
      </div>
    </div>
  );
}
