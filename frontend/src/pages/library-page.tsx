import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  Headphones,
  Heart,
  PackageOpen,
  Search,
  ShoppingBag,
  Star,
  Tag,
} from "lucide-react";
import { ZipIllustration } from "@/components/brand/zip-illustration";
import { RowMenu } from "@/components/library/row-menu";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogCloseButton, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { LinkButton } from "@/components/ui/link-button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { downloadApi } from "@/lib/api/catalog-api";
import { ApiRequestError } from "@/lib/api/client";
import { TONE_CLASSES, type Tone } from "@/lib/category-visual";
import { cn } from "@/lib/cn";
import { formatLongDate, formatPrice, showingRange } from "@/lib/format";
import { supportMailto } from "@/lib/support";
import { useDocumentTitle } from "@/lib/use-document-title";
import type { EntitlementStatus, LibraryEntry } from "@/types/api";

const PAGE_SIZE = 5;

type Tab = "all" | "downloads" | "reviews";
type StatusFilter = "all" | EntitlementStatus;

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All products" },
  { value: "available", label: "Ready to download" },
  { value: "exhausted", label: "Download limit reached" },
  { value: "expired", label: "Access expired" },
];

function StatCard({
  icon: Icon,
  tone,
  label,
  value,
  note,
  noteTone = "muted",
}: {
  icon: typeof ShoppingBag;
  tone: Tone;
  label: string;
  value: string;
  note: string;
  noteTone?: "muted" | "success";
}) {
  return (
    <div className="rounded-surface-soft border border-border-default bg-surface-tint p-3">
      <span className={cn("flex h-10 w-10 items-center justify-center rounded-interactive", TONE_CLASSES[tone])}>
        <Icon size={20} aria-hidden="true" />
      </span>
      <p className="type-caption mt-2 text-text-secondary">{label}</p>
      <p className="type-title font-bold text-text-primary text-tabular">{value}</p>
      <p className={cn("type-caption", noteTone === "success" ? "text-status-success-text" : "text-text-secondary")}>{note}</p>
    </div>
  );
}

function DownloadsNote({ entry }: { entry: LibraryEntry }) {
  if (entry.status === "expired") {
    return <span className="type-caption text-status-error-text">Access expired</span>;
  }
  if (entry.downloadLimit === null) {
    return <span className="type-caption text-status-success-text">Unlimited downloads</span>;
  }
  if (entry.status === "exhausted") {
    return <span className="type-caption text-status-warning-text">Download limit reached</span>;
  }
  return (
    <span className="type-caption text-text-secondary text-tabular">
      {entry.downloadsRemaining} / {entry.downloadLimit} downloads left
    </span>
  );
}

export function LibraryPage() {
  useDocumentTitle("My Library");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [tab, setTab] = useState<Tab>("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [filterOpen, setFilterOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // The "Downloads" tab is the same list restricted to what can be downloaded now.
  const effectiveStatus: StatusFilter = tab === "downloads" ? "available" : status;

  const statsQuery = useQuery({ queryKey: ["library", "stats"], queryFn: downloadApi.stats });
  const listQuery = useQuery({
    queryKey: ["library", "list", { q: debouncedSearch, status: effectiveStatus, page }],
    queryFn: () =>
      downloadApi.library({ q: debouncedSearch || undefined, status: effectiveStatus, page, pageSize: PAGE_SIZE }),
    placeholderData: keepPreviousData,
    enabled: tab !== "reviews",
  });

  const downloadMutation = useMutation({
    mutationFn: downloadApi.getDownloadUrl,
    onSuccess: (result) => {
      // The signed URL responds with Content-Disposition: attachment, so
      // navigating to it downloads the file without leaving the page.
      window.location.assign(result.downloadUrl);
      void queryClient.invalidateQueries({ queryKey: ["library"] });
    },
    onError: (err) => {
      showToast({
        variant: "error",
        title: "Download failed",
        description: err instanceof ApiRequestError ? err.message : "Please try again.",
      });
    },
  });

  const stats = statsQuery.data;
  const entries = listQuery.data?.data ?? [];
  const meta = listQuery.data?.meta;
  const total = meta?.total ?? 0;
  const totalPages = meta?.totalPages ?? 1;
  const range = showingRange(page, PAGE_SIZE, total);
  const supportHref = supportMailto("Help with my purchases");

  const TABS: { id: Tab | "wishlist"; label: string; icon: typeof ShoppingBag }[] = [
    { id: "all", label: "All Products", icon: ShoppingBag },
    { id: "downloads", label: "Downloads", icon: Download },
    { id: "wishlist", label: "Wishlist", icon: Heart },
    { id: "reviews", label: "Reviews", icon: Star },
  ];

  return (
    <div className="mx-auto max-w-[1024px] px-4 py-6 sm:px-6">
      <h1 className="type-heading-xl font-bold text-text-primary">My Library</h1>
      <p className="type-body mt-1 text-text-secondary">All your purchased products in one place</p>

      <div role="tablist" aria-label="Library sections" className="mt-5 grid grid-cols-4 rounded-surface-soft border border-border-default bg-surface-base">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = id === tab;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                if (id === "wishlist") {
                  navigate("/wishlist");
                  return;
                }
                setTab(id);
                setPage(1);
              }}
              className={cn(
                "focus-ring motion-feedback flex min-h-14 flex-col items-center justify-center gap-1 border-b-2 px-1 py-2 type-caption font-medium sm:flex-row sm:gap-2 sm:type-body-small",
                active ? "border-interactive-primary text-text-link" : "border-transparent text-text-secondary"
              )}
            >
              <Icon size={20} aria-hidden="true" />
              <span className="whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </div>

      <section aria-label="Summary" className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {statsQuery.isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} variant="rectangular" className="h-32" />)
        ) : (
          <>
            <StatCard
              icon={ShoppingBag}
              tone="blue"
              label="Total Orders"
              value={String(stats?.totalOrders ?? 0)}
              note={`+${stats?.ordersThisMonth ?? 0} this month`}
              noteTone="success"
            />
            <StatCard
              icon={Download}
              tone="green"
              label="Downloads"
              value={String(stats?.availableDownloads ?? 0)}
              note="Available downloads"
            />
            <StatCard icon={Tag} tone="purple" label="Total Spent" value={formatPrice(stats?.totalSpent ?? 0)} note="Lifetime value" />
            <StatCard icon={Bookmark} tone="amber" label="Wishlist" value={String(stats?.wishlistCount ?? 0)} note="Saved items" />
          </>
        )}
      </section>

      {tab === "reviews" ? (
        <div className="mt-6 flex flex-col items-center gap-2 rounded-surface-soft border border-border-default py-12 text-center">
          <Star size={32} className="text-text-muted" aria-hidden="true" />
          <p className="type-title text-text-primary">Reviews are coming soon</p>
          <p className="type-body-small max-w-xs text-text-secondary">
            You'll be able to rate and review the products you've bought right here.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-4 flex gap-3">
            <div className="min-w-0 flex-1">
              <Input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search in your library…"
                aria-label="Search your library"
                leadingIcon={<Search size={20} />}
              />
            </div>
            <Button
              variant="secondary"
              leadingIcon={<Filter size={20} />}
              onClick={() => setFilterOpen(true)}
              disabled={tab === "downloads"}
              className="text-text-link"
            >
              Filter
            </Button>
          </div>

          <div className="mt-4" aria-live="polite">
            {listQuery.isLoading ? (
              <div className="flex flex-col gap-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} variant="rectangular" className="h-28 w-full" />
                ))}
              </div>
            ) : listQuery.isError ? (
              <div className="flex flex-col items-center gap-3 py-16 text-center">
                <AlertCircle size={32} className="text-status-error-icon" />
                <p className="type-title text-text-primary">Couldn't load your library</p>
                <Button variant="secondary" onClick={() => listQuery.refetch()}>Try again</Button>
              </div>
            ) : entries.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-16 text-center">
                <PackageOpen size={32} className="text-text-muted" />
                <p className="type-title text-text-primary">
                  {debouncedSearch || effectiveStatus !== "all" ? "No matching products" : "No purchases yet"}
                </p>
                <p className="type-body-small text-text-secondary">
                  {debouncedSearch || effectiveStatus !== "all"
                    ? "Try a different search or filter."
                    : "Products you buy will show up here for instant download."}
                </p>
                {!debouncedSearch && effectiveStatus === "all" ? (
                  <LinkButton to="/browse" variant="secondary">Browse products</LinkButton>
                ) : null}
              </div>
            ) : (
              <ul className="flex flex-col gap-3">
                {entries.map((entry) => {
                  const canDownload = entry.status === "available";
                  const isThisDownloading = downloadMutation.isPending && downloadMutation.variables === entry.productId;
                  return (
                    <li key={entry.productId}>
                      <Card padding="none" className="flex items-start gap-3 p-3">
                        <img
                          src={entry.product.thumbnailUrl}
                          alt=""
                          loading="lazy"
                          className="h-16 w-16 shrink-0 rounded-surface-tight object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <Link
                            to={`/products/${entry.product.slug}`}
                            className="focus-ring type-body-small line-clamp-2 rounded-md font-semibold text-text-primary"
                          >
                            {entry.product.title}
                          </Link>
                          {entry.product.tagline ? (
                            <p className="type-caption truncate text-text-secondary">{entry.product.tagline}</p>
                          ) : null}
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="rounded-md bg-surface-tint px-1.5 py-0.5 type-caption font-medium text-text-link">
                              v{entry.product.version}
                            </span>
                            <span className="inline-flex items-center gap-1 type-caption text-text-secondary">
                              <CalendarDays size={16} aria-hidden="true" />
                              {formatLongDate(entry.purchasedAt)}
                            </span>
                          </div>
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-1">
                          <RowMenu slug={entry.product.slug} title={entry.product.title} />
                          <Button
                            variant="soft"
                            size="sm"
                            leadingIcon={<Download size={16} />}
                            disabled={!canDownload}
                            isLoading={isThisDownloading}
                            onClick={() => downloadMutation.mutate(entry.productId)}
                          >
                            Download
                          </Button>
                          <DownloadsNote entry={entry} />
                        </div>
                      </Card>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {total > 0 ? (
            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="type-caption text-text-secondary text-tabular">
                Showing {range.from} to {range.to} of {total} products
              </p>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" isIconOnly aria-label="Previous page" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  <ChevronLeft size={20} />
                </Button>
                <Button variant="secondary" size="sm" isIconOnly aria-label="Next page" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                  <ChevronRight size={20} />
                </Button>
              </div>
            </div>
          ) : null}
        </>
      )}

      <section className="mt-6 overflow-hidden rounded-surface-soft border border-border-default bg-gradient-to-br from-surface-tint to-accent-subtle p-5">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <h2 className="type-title text-text-primary">Need help?</h2>
            <p className="type-body-small mt-1 text-text-secondary">
              If you face any issue with your downloads or purchases, we're here to help.
            </p>
            {supportHref ? (
              <LinkButton to={supportHref} variant="outline" className="mt-3" leadingIcon={<Headphones size={20} />} trailingIcon={<ArrowRight size={20} />}>
                Contact Support
              </LinkButton>
            ) : null}
          </div>
          <div className="w-2/5 shrink-0">
            <ZipIllustration variant="simple" />
          </div>
        </div>
      </section>

      <Dialog open={filterOpen} onClose={() => setFilterOpen(false)}>
        <DialogHeader>
          <DialogTitle>Filter library</DialogTitle>
          <DialogCloseButton />
        </DialogHeader>
        <fieldset className="flex flex-col gap-1">
          <legend className="sr-only">Show</legend>
          {STATUS_OPTIONS.map((option) => (
            <label key={option.value} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-interactive px-2 type-body text-text-primary hover:bg-surface-subtle">
              <input
                type="radio"
                name="library-status"
                value={option.value}
                checked={status === option.value}
                onChange={() => {
                  setStatus(option.value);
                  setPage(1);
                }}
                className="focus-ring h-4 w-4"
              />
              {option.label}
            </label>
          ))}
        </fieldset>
        <DialogFooter>
          <Button
            variant="secondary"
            onClick={() => {
              setStatus("all");
              setPage(1);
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
