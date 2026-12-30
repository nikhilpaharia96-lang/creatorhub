import { NavLink } from "react-router-dom";
import { Heart, House, LayoutGrid, SquareArrowDown, User } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Primary mobile navigation (hidden from md up, where the header carries
 * the links). The active state fills the icon — a deliberate exception to
 * the outline-only icon rule, matching the approved mobile design.
 */
export function BottomNav() {
  const items = [
    { to: "/", label: "Home", end: true, icon: (active: boolean) => <House size={24} fill={active ? "currentColor" : "none"} /> },
    { to: "/categories", label: "Categories", end: false, icon: (active: boolean) => <LayoutGrid size={24} fill={active ? "currentColor" : "none"} /> },
    {
      to: "/library",
      label: "My Library",
      end: false,
      icon: (active: boolean) => (
        // Negative margin cancels the padding so the icon row keeps the
        // same height as the other tabs and the labels stay aligned.
        <span className={cn("-m-0.5 inline-flex rounded-md p-0.5", active && "bg-interactive-primary text-text-on-accent")}>
          <SquareArrowDown size={24} />
        </span>
      ),
    },
    { to: "/wishlist", label: "Wishlist", end: false, icon: (active: boolean) => <Heart size={24} fill={active ? "currentColor" : "none"} /> },
    { to: "/account", label: "Account", end: false, icon: (active: boolean) => <User size={24} fill={active ? "currentColor" : "none"} /> },
  ];

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-sticky border-t border-border-default bg-surface-base pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="mx-auto grid max-w-[640px] grid-cols-5">
        {items.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "focus-ring motion-feedback flex min-h-14 flex-col items-center justify-center gap-1 px-1 py-2 type-caption",
                  isActive ? "text-interactive-primary" : "text-text-secondary"
                )
              }
            >
              {({ isActive }) => (
                <>
                  {item.icon(isActive)}
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
