import { cn } from "@/lib/cn";

/** CreatorHub hexagon mark. Colour comes from `currentColor`. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-8 w-8", className)} aria-hidden="true">
      <path d="M16 2.5 27.7 9.25v13.5L16 29.5 4.3 22.75V9.25L16 2.5Z" fill="currentColor" />
      <path
        d="M16 9.2 21.9 12.6v6.8L16 22.8l-5.9-3.4v-6.8L16 9.2Z"
        fill="none"
        stroke="var(--color-text-on-accent)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="16" r="2.1" fill="var(--color-text-on-accent)" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark className="text-interactive-primary" />
      <span className="type-heading-md font-bold text-text-primary">
        Creator<span className="text-interactive-primary">Hub</span>
      </span>
    </span>
  );
}
