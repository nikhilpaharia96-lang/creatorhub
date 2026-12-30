import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, ArrowRight, ChevronRight, SearchX, Search } from "lucide-react";
import { ZipIllustration } from "@/components/brand/zip-illustration";
import { Input } from "@/components/ui/input";
import { LinkButton } from "@/components/ui/link-button";
import { Skeleton } from "@/components/ui/skeleton";
import { productApi } from "@/lib/api/catalog-api";
import { categoryVisual, sortCategories, TONE_CLASSES } from "@/lib/category-visual";
import { cn } from "@/lib/cn";
import { formatCountPlus } from "@/lib/format";
import { supportMailto } from "@/lib/support";
import { useDocumentTitle } from "@/lib/use-document-title";

export function CategoriesPage() {
  useDocumentTitle("Categories");
  const [search, setSearch] = useState("");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["categories"],
    queryFn: productApi.categories,
    staleTime: 5 * 60 * 1000,
  });

  const term = search.trim().toLowerCase();
  const categories = sortCategories(data ?? []).filter((c) => c.name.toLowerCase().includes(term));
  const requestHref = supportMailto("Product request");

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6">
      <h1 className="type-heading-xl font-bold text-text-primary">Categories</h1>
      <p className="type-body mt-1 text-text-secondary">Browse all digital product categories</p>

      <div className="mt-5">
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search categories…"
          aria-label="Search categories"
          leadingIcon={<Search size={20} />}
        />
      </div>

      <div className="mt-4">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} variant="rectangular" className="h-20" />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <AlertCircle size={32} className="text-status-error-icon" />
            <p className="type-title text-text-primary">Couldn't load categories</p>
            <p className="type-body-small text-text-secondary">Please try refreshing the page.</p>
          </div>
        ) : categories.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <SearchX size={32} className="text-text-muted" />
            <p className="type-title text-text-primary">No categories found</p>
            <p className="type-body-small text-text-secondary">Try a different search term.</p>
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {categories.map((category) => {
              const { icon: Icon, tone } = categoryVisual(category.name);
              return (
                <li key={category.name}>
                  <Link
                    to={`/browse?category=${encodeURIComponent(category.name)}`}
                    className="focus-ring motion-feedback flex h-full items-center gap-2 rounded-surface-soft border border-border-default bg-surface-raised p-2.5 shadow-xs hover:shadow-sm"
                  >
                    <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-interactive", TONE_CLASSES[tone])}>
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="type-body-small block font-semibold text-text-primary">{category.name}</span>
                      <span className="type-caption block text-text-secondary">
                        {formatCountPlus(category.count)} Products
                      </span>
                    </span>
                    <ChevronRight size={16} className="shrink-0 text-text-link" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <section className="mt-6 overflow-hidden rounded-surface-soft bg-gradient-to-br from-interactive-primary-hover to-interactive-primary p-5 text-text-on-accent">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <h2 className="type-title">Can't find what you're looking for?</h2>
            <p className="type-body-small mt-1 opacity-90">Request a product and we'll notify you when it's available.</p>
            {requestHref ? (
              <LinkButton to={requestHref} variant="soft" className="mt-4" trailingIcon={<ArrowRight size={20} />}>
                Request a Product
              </LinkButton>
            ) : null}
          </div>
          <div className="w-2/5 shrink-0 opacity-90">
            <ZipIllustration variant="simple" />
          </div>
        </div>
      </section>
    </div>
  );
}
