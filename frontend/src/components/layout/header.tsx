import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Bell, Menu, Search, ShoppingCart } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/link-button";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useAuth } from "@/providers/auth-provider";
import { useCart } from "@/providers/cart-provider";
import { cn } from "@/lib/cn";
import { MobileMenu } from "./mobile-menu";

const DESKTOP_LINKS = [
  { to: "/browse", label: "Browse" },
  { to: "/categories", label: "Categories" },
  { to: "/library", label: "My Library" },
  { to: "/wishlist", label: "Wishlist" },
];

export function Header() {
  const { user } = useAuth();
  const { items } = useCart();
  const { showToast } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-sticky border-b border-border-default bg-surface-base">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-2 px-4 sm:px-6">
        <Button
          variant="ghost"
          isIconOnly
          aria-label="Open menu"
          className="md:hidden"
          onClick={() => setMenuOpen(true)}
        >
          <Menu size={24} />
        </Button>

        <Link to="/" className="focus-ring rounded-interactive" aria-label="CreatorHub home">
          <Logo />
        </Link>

        <nav className="ml-6 hidden flex-1 items-center gap-1 md:flex" aria-label="Main">
          {DESKTOP_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  "focus-ring motion-feedback rounded-interactive px-3 py-2 type-body-small font-medium",
                  isActive ? "bg-surface-tint text-text-link" : "text-text-secondary hover:text-text-primary"
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center md:ml-0">
          <LinkButton to="/browse" variant="ghost" isIconOnly aria-label="Search products">
            <Search size={24} />
          </LinkButton>

          <span className="relative">
            <LinkButton to="/cart" variant="ghost" isIconOnly aria-label={`Cart, ${items.length} items`}>
              <ShoppingCart size={24} />
            </LinkButton>
            {items.length > 0 ? (
              <Badge
                variant="brand"
                size="sm"
                className="pointer-events-none absolute -right-0.5 top-0.5 min-w-5 bg-interactive-primary px-1 text-text-on-accent"
              >
                {items.length}
              </Badge>
            ) : null}
          </span>

          {user ? (
            <Button
              variant="ghost"
              isIconOnly
              aria-label="Notifications"
              onClick={() => showToast({ variant: "info", title: "You're all caught up", description: "No new notifications." })}
            >
              <Bell size={24} />
            </Button>
          ) : null}

          <span className="ml-1 hidden md:inline-flex">
            {user ? (
              <LinkButton to="/account" variant="soft" size="sm">
                {user.name.split(" ")[0]}
              </LinkButton>
            ) : (
              <LinkButton to="/login" variant="primary" size="sm">
                Sign in
              </LinkButton>
            )}
          </span>
        </div>
      </div>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  );
}
