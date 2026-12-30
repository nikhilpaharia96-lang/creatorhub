import { useEffect, useState } from "react";
import { ArrowRight, BadgeCheck } from "lucide-react";
import { ZipIllustration } from "@/components/brand/zip-illustration";
import { LinkButton } from "@/components/ui/link-button";
import { useReducedMotion } from "@/lib/theme/use-reduced-motion";
import { cn } from "@/lib/cn";

interface Slide {
  pill: string;
  line1: string;
  accent: string;
  body: string;
  cta: string;
  to: string;
}

const SLIDES: Slide[] = [
  {
    pill: "#1 Digital Marketplace",
    line1: "Create Once.",
    accent: "Sell Everywhere.",
    body: "Join thousands of creators selling digital products.",
    cta: "Explore Now",
    to: "/browse",
  },
  {
    pill: "Instant Delivery",
    line1: "Download Instantly.",
    accent: "Use Everywhere.",
    body: "Secure checkout and files ready the moment you pay.",
    cta: "Browse Products",
    to: "/browse",
  },
  {
    pill: "Top Rated",
    line1: "Premium Templates.",
    accent: "Ready to Ship.",
    body: "Website templates and source code to launch faster.",
    cta: "View Templates",
    to: "/browse?category=Website%20Templates",
  },
  {
    pill: "Automation",
    line1: "Workflows That",
    accent: "Run Themselves.",
    body: "n8n and AI automation bundles you can import in minutes.",
    cta: "See Workflows",
    to: "/browse?category=n8n%20Workflows",
  },
];

const AUTOPLAY_MS = 6000;

export function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  // Autoplay only when the user hasn't hovered/focused the banner and
  // hasn't asked for reduced motion (auto-advancing content is motion).
  useEffect(() => {
    if (paused || prefersReducedMotion) return;
    const timer = setInterval(() => setIndex((current) => (current + 1) % SLIDES.length), AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [paused, prefersReducedMotion]);

  const slide = SLIDES[index];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured highlights"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="overflow-hidden rounded-surface-soft border border-border-default bg-gradient-to-br from-surface-tint to-accent-subtle p-4"
    >
      <div className="flex items-center gap-1" aria-live={paused ? "polite" : "off"}>
        <div className="min-w-0 flex-1">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-surface-base px-2 py-1 type-caption font-medium text-text-link">
            <BadgeCheck size={16} aria-hidden="true" />
            {slide.pill}
          </span>
          <h1 className="type-heading-lg mt-3 font-bold text-text-primary">
            {slide.line1}
            <br />
            <span className="text-interactive-primary">{slide.accent}</span>
          </h1>
          <p className="type-body-small mt-2 text-text-secondary">{slide.body}</p>
          <LinkButton to={slide.to} className="mt-4" trailingIcon={<ArrowRight size={20} />}>
            {slide.cta}
          </LinkButton>
        </div>
        <div className="w-2/5 shrink-0">
          <ZipIllustration variant="window" />
        </div>
      </div>

      <div className="mt-3 flex justify-center gap-2" role="group" aria-label="Choose slide">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === index}
            onClick={() => setIndex(i)}
            className={cn(
              "focus-ring motion-feedback h-2 rounded-full",
              i === index ? "w-5 bg-interactive-primary" : "w-2 bg-border-strong"
            )}
          />
        ))}
      </div>
    </section>
  );
}
