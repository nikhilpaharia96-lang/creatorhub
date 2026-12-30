import type { AnchorHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import { buttonClasses, type ButtonClassOptions } from "./button";

interface LinkButtonProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className">,
    ButtonClassOptions {
  /** In-app path ("/library") renders a router Link; anything else a plain <a>. */
  to: string;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  children?: ReactNode;
}

/**
 * A link styled as a Button. Icon-only usage must provide aria-label.
 * Shares class generation with Button via buttonClasses().
 */
export function LinkButton({
  to,
  variant,
  size,
  fullWidth,
  isIconOnly,
  className,
  leadingIcon,
  trailingIcon,
  children,
  ...rest
}: LinkButtonProps) {
  const classes = buttonClasses({ variant, size, fullWidth, isIconOnly, className });
  const content = (
    <>
      {leadingIcon ? <span className="inline-flex shrink-0" aria-hidden="true">{leadingIcon}</span> : null}
      {children}
      {trailingIcon ? <span className="inline-flex shrink-0" aria-hidden="true">{trailingIcon}</span> : null}
    </>
  );

  if (to.startsWith("/")) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    );
  }
  return (
    <a href={to} className={classes} {...rest}>
      {content}
    </a>
  );
}
