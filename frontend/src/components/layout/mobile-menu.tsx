import { Link } from "react-router-dom";
import { Dialog, DialogCloseButton, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/providers/auth-provider";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/browse", label: "Browse all products" },
  { to: "/categories", label: "Categories" },
  { to: "/library", label: "My Library" },
  { to: "/wishlist", label: "Wishlist" },
  { to: "/cart", label: "Cart" },
  { to: "/account", label: "Account" },
];

const ITEM_CLASS =
  "focus-ring motion-feedback rounded-interactive px-3 py-3 type-body text-text-primary hover:bg-surface-subtle";

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, logout } = useAuth();

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogHeader>
        <DialogTitle>Menu</DialogTitle>
        <DialogCloseButton />
      </DialogHeader>
      <nav aria-label="Mobile" className="flex flex-col">
        {LINKS.map((link) => (
          <Link key={link.to} to={link.to} onClick={onClose} className={ITEM_CLASS}>
            {link.label}
          </Link>
        ))}
        {user?.role === "ADMIN" ? (
          <Link to="/admin" onClick={onClose} className={ITEM_CLASS}>
            Admin panel
          </Link>
        ) : null}
        {user ? (
          <button
            type="button"
            onClick={() => {
              onClose();
              void logout();
            }}
            className="focus-ring motion-feedback rounded-interactive px-3 py-3 text-left type-body text-status-error-text hover:bg-surface-subtle"
          >
            Sign out
          </button>
        ) : (
          <Link to="/login" onClick={onClose} className={`${ITEM_CLASS} text-text-link`}>
            Sign in
          </Link>
        )}
      </nav>
    </Dialog>
  );
}
