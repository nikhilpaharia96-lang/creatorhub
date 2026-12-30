import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Heart, LogOut, PackageOpen, ShieldCheck, SquareArrowDown } from "lucide-react";
import { AccountSettings } from "@/components/account-settings";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/link-button";
import { Skeleton } from "@/components/ui/skeleton";
import { orderApi } from "@/lib/api/catalog-api";
import { formatLongDate, formatPrice } from "@/lib/format";
import { useDocumentTitle } from "@/lib/use-document-title";
import { useAuth } from "@/providers/auth-provider";
import type { OrderStatus } from "@/types/api";

const STATUS_VARIANT: Record<OrderStatus, "neutral" | "success" | "error" | "warning"> = {
  PENDING: "neutral",
  PAID: "success",
  FAILED: "error",
  REFUNDED: "warning",
};

const ROW_CLASS =
  "focus-ring motion-feedback flex items-center gap-3 rounded-surface-soft border border-border-default bg-surface-raised p-4 hover:bg-surface-subtle";

export function AccountPage() {
  useDocumentTitle("Account");
  const { user, isLoading, logout } = useAuth();
  const navigate = useNavigate();

  const ordersQuery = useQuery({
    queryKey: ["orders"],
    queryFn: orderApi.list,
    enabled: Boolean(user),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[640px] px-4 py-6">
        <Skeleton variant="rectangular" className="h-24 w-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto flex max-w-[480px] flex-col items-center gap-3 px-4 py-16 text-center">
        <h1 className="type-heading-lg font-bold text-text-primary">Your account</h1>
        <p className="type-body text-text-secondary">Sign in to see your library, orders and wishlist.</p>
        <div className="mt-2 flex w-full flex-col gap-3 sm:flex-row">
          <LinkButton to="/login" fullWidth>Sign in</LinkButton>
          <LinkButton to="/register" variant="secondary" fullWidth>Create account</LinkButton>
        </div>
        <Link to="/contact" className="focus-ring type-body-small text-center text-text-link hover:underline">Contact support</Link>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <div className="mx-auto flex max-w-[640px] flex-col gap-5 px-4 py-6">
      <Card padding="md" className="flex items-center gap-4">
        <Avatar name={user.name} size="xl" />
        <div className="min-w-0 flex-1">
          <h1 className="type-title truncate text-text-primary">{user.name}</h1>
          <p className="type-body-small truncate text-text-secondary">{user.email}</p>
          {user.role === "ADMIN" ? <Badge variant="brand" size="sm" className="mt-1">Admin</Badge> : null}
        </div>
      </Card>

      <AccountSettings name={user.name} />

      <Link to="/contact" className="focus-ring type-body-small text-center text-text-link hover:underline">Contact support</Link>

      <ul className="flex flex-col gap-2">
        <li>
          <Link to="/library" className={ROW_CLASS}>
            <SquareArrowDown size={24} className="text-interactive-primary" aria-hidden="true" />
            <span className="type-body flex-1 text-text-primary">My Library</span>
            <ChevronRight size={20} className="text-text-muted" aria-hidden="true" />
          </Link>
        </li>
        <li>
          <Link to="/wishlist" className={ROW_CLASS}>
            <Heart size={24} className="text-interactive-primary" aria-hidden="true" />
            <span className="type-body flex-1 text-text-primary">Wishlist</span>
            <ChevronRight size={20} className="text-text-muted" aria-hidden="true" />
          </Link>
        </li>
        {user.role === "ADMIN" ? (
          <li>
            <Link to="/admin" className={ROW_CLASS}>
              <ShieldCheck size={24} className="text-interactive-primary" aria-hidden="true" />
              <span className="type-body flex-1 text-text-primary">Admin panel</span>
              <ChevronRight size={20} className="text-text-muted" aria-hidden="true" />
            </Link>
          </li>
        ) : null}
      </ul>

      <section aria-labelledby="orders-heading">
        <h2 id="orders-heading" className="type-title mb-3 font-bold text-text-primary">Order history</h2>
        {ordersQuery.isLoading ? (
          <Skeleton variant="rectangular" className="h-20 w-full" />
        ) : ordersQuery.isError ? (
          <p className="type-body-small text-status-error-text">Couldn't load your orders.</p>
        ) : ordersQuery.data && ordersQuery.data.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {ordersQuery.data.map((order) => (
              <li key={order.id}>
                <Card padding="sm" className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="type-body-small truncate font-medium text-text-primary">
                      {order.items.map((item) => item.product.title).join(", ")}
                    </p>
                    <p className="type-caption text-text-secondary">{formatLongDate(order.createdAt)}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="type-body-small font-semibold text-text-primary text-tabular">
                      {formatPrice(order.totalAmount, order.currency)}
                    </p>
                    <Badge variant={STATUS_VARIANT[order.status]} size="sm">{order.status}</Badge>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-surface-soft border border-border-default py-8 text-center">
            <PackageOpen size={32} className="text-text-muted" aria-hidden="true" />
            <p className="type-body-small text-text-secondary">No orders yet.</p>
          </div>
        )}
      </section>

      <Button variant="secondary" leadingIcon={<LogOut size={20} />} onClick={handleLogout}>
        Sign out
      </Button>
    </div>
  );
}
