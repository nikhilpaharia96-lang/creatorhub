import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Small "⋮" popover for a list row. Closes on outside click and Escape. */
export function RowMenu({ slug, title }: { slug: string; title: string }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <Button
        variant="ghost"
        size="sm"
        isIconOnly
        aria-label={`More options for ${title}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <MoreVertical size={20} />
      </Button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-full z-dropdown mt-1 w-48 rounded-interactive border border-border-default bg-surface-floating p-1 shadow-md"
        >
          <Link
            role="menuitem"
            to={`/products/${slug}`}
            onClick={() => setOpen(false)}
            className="focus-ring motion-feedback block rounded-md px-3 py-2 type-body-small text-text-primary hover:bg-surface-subtle"
          >
            View product page
          </Link>
        </div>
      ) : null}
    </div>
  );
}
