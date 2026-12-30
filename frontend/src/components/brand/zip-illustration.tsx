import { cn } from "@/lib/cn";

/**
 * Decorative "files in a ZIP folder" illustration used on the hero, the
 * library help card and the category banner. Pure SVG; every colour is a
 * design-token CSS variable, so it follows theme changes.
 */
export function ZipIllustration({
  variant = "window",
  className,
}: {
  variant?: "window" | "simple";
  className?: string;
}) {
  return (
    <svg viewBox="0 0 240 200" className={cn("h-auto w-full", className)} aria-hidden="true">
      {variant === "window" ? (
        <g>
          <rect x="86" y="14" width="140" height="104" rx="10" fill="var(--color-surface-base)" stroke="var(--color-border-default)" />
          <rect x="86" y="14" width="140" height="22" rx="10" fill="var(--color-interactive-primary)" />
          <circle cx="100" cy="25" r="3" fill="var(--color-text-on-accent)" opacity=".85" />
          <circle cx="110" cy="25" r="3" fill="var(--color-text-on-accent)" opacity=".6" />
          <circle cx="120" cy="25" r="3" fill="var(--color-text-on-accent)" opacity=".4" />
          <rect x="100" y="48" width="58" height="8" rx="4" fill="var(--color-neutral-200)" />
          <rect x="100" y="64" width="90" height="6" rx="3" fill="var(--color-neutral-100)" />
          <rect x="100" y="78" width="72" height="6" rx="3" fill="var(--color-neutral-100)" />
          <rect x="100" y="92" width="84" height="6" rx="3" fill="var(--color-neutral-100)" />
        </g>
      ) : (
        <g>
          <rect x="70" y="8" width="104" height="72" rx="8" fill="var(--color-surface-base)" stroke="var(--color-border-default)" />
          <rect x="82" y="22" width="52" height="7" rx="3.5" fill="var(--color-neutral-200)" />
          <rect x="82" y="36" width="76" height="5" rx="2.5" fill="var(--color-neutral-100)" />
          <rect x="82" y="48" width="64" height="5" rx="2.5" fill="var(--color-neutral-100)" />
        </g>
      )}

      {/* back folder */}
      <path d="M14 76a8 8 0 0 1 8-8h30l9 10h38a8 8 0 0 1 8 8v52a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8V76Z" fill="var(--color-interactive-primary)" />
      {/* image card */}
      <rect x="30" y="122" width="52" height="56" rx="8" fill="var(--color-surface-base)" stroke="var(--color-border-default)" />
      <path d="M38 166l12-14 9 10 6-7 9 11H38Z" fill="var(--color-interactive-primary)" />
      <circle cx="68" cy="136" r="5" fill="var(--color-interactive-primary)" opacity=".65" />

      {/* ZIP box */}
      <path d="M118 112 188 92l38 20v50l-38 18-70-14v-54Z" fill="var(--color-accent-subtle)" />
      <path d="M118 112 188 92l38 20-70 20-38-20Z" fill="var(--color-surface-base)" opacity=".7" />
      <rect x="132" y="104" width="64" height="52" rx="8" transform="rotate(-10 164 130)" fill="var(--color-interactive-primary-hover)" />
      <text
        x="164"
        y="136"
        textAnchor="middle"
        transform="rotate(-10 164 130)"
        fontFamily="Inter, Arial, sans-serif"
        fontWeight="800"
        fontSize="20"
        fill="var(--color-text-on-accent)"
      >
        ZIP
      </text>
      <path d="M10 170h112c8 0 12 4 12 10 0 8-8 12-18 12H28c-10 0-18-4-18-12 0-6 4-10 10-10Z" fill="var(--color-accent-subtle)" opacity=".9" />
    </svg>
  );
}
