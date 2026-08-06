import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/cn";

export const buttonVariants = cva(
  "group inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-foreground text-background hover:opacity-85",
        secondary:
          "border border-line-strong bg-surface text-foreground hover:border-foreground",
        inverse:
          "border border-background/30 text-background hover:bg-background/10",
        light: "bg-background text-foreground hover:opacity-85",
        ghost: "text-muted hover:text-foreground",
      },
      size: {
        sm: "h-9 rounded-lg px-4 text-sm",
        md: "h-11 rounded-lg px-6 text-sm",
        lg: "h-12 rounded-lg px-7 text-[15px]",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps extends VariantProps<typeof buttonVariants> {
  href?: string;
  external?: boolean;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
}

export function Button({
  href,
  external,
  arrow,
  className,
  variant,
  size,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size }), className);

  const content = (
    <>
      <span>{children}</span>

      {arrow && (
        <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
      )}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={classes}
        {...(external
          ? {
              target: "_blank",
              rel: "noreferrer",
            }
          : {})}
      >
        {content}
      </Link>
    );
  }

  return (
    <button className={classes} {...props}>
      {content}
    </button>
  );
}