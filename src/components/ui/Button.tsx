import Link from "next/link";
import type { ButtonHTMLAttributes, MouseEventHandler, ReactNode } from "react";
import { isExternalHref } from "@/config/site";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "inverse";
type Size = "sm" | "md" | "lg";

interface BaseProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
  /** Optional icon slot */
  icon?: ReactNode;
  iconPosition?: "left" | "right";
  fullWidth?: boolean;
}

interface ButtonAsLink extends BaseProps {
  href: string;
}

interface ButtonAsButton extends BaseProps {
  href?: undefined;
  type?: ButtonHTMLAttributes<HTMLButtonElement>["type"];
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  form?: string;
  name?: string;
  value?: string;
  "aria-label"?: string;
  "aria-expanded"?: boolean;
  "aria-controls"?: string;
}

export type ButtonProps = ButtonAsLink | ButtonAsButton;

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap transition-colors duration-150 select-none disabled:opacity-60 disabled:pointer-events-none";

const variants: Record<Variant, string> = {
  primary: "bg-primary-500 text-white hover:bg-primary-600 active:bg-primary-600",
  secondary: "bg-white text-ink border border-line hover:border-ink/30 hover:bg-surface",
  ghost: "text-ink hover:bg-surface",
  inverse: "bg-white text-primary-500 hover:bg-primary-50",
};

/* md/lg meet the 44px touch-target guideline */
const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-5 text-[15px]",
  lg: "h-12 px-6 text-base",
};

function isLink(props: ButtonProps): props is ButtonAsLink {
  return typeof props.href === "string";
}

export function Button(props: ButtonProps) {
  const {
    variant = "primary",
    size = "md",
    className,
    children,
    icon,
    iconPosition = "right",
    fullWidth,
  } = props;

  const classes = cn(base, variants[variant], sizes[size], fullWidth && "w-full", className);
  const content = (
    <>
      {icon && iconPosition === "left" ? <span aria-hidden="true">{icon}</span> : null}
      {children}
      {icon && iconPosition === "right" ? <span aria-hidden="true">{icon}</span> : null}
    </>
  );

  if (isLink(props)) {
    const { href } = props;
    if (isExternalHref(href)) {
      const isMail = href.startsWith("mailto:");
      return (
        <a
          href={href}
          className={classes}
          rel={isMail ? undefined : "noopener noreferrer"}
          target={isMail ? undefined : "_blank"}
        >
          {content}
        </a>
      );
    }
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }

  const { type = "button", disabled, onClick, form, name, value } = props;
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      form={form}
      name={name}
      value={value}
      aria-label={props["aria-label"]}
      aria-expanded={props["aria-expanded"]}
      aria-controls={props["aria-controls"]}
      className={classes}
    >
      {content}
    </button>
  );
}
