import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "group inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium outline-none transition-all duration-300 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-black disabled:pointer-events-none disabled:opacity-60",
  {
    variants: {
      variant: {
        primary: "bg-black text-white hover:bg-neutral-800",
        secondary:
          "border border-neutral-300 bg-white text-black hover:border-black hover:bg-neutral-50",
        accent: "bg-orange-500 text-neutral-950 hover:bg-orange-400",
        inverse: "border border-white/20 text-white hover:bg-white/10",
        ghost: "text-neutral-600 hover:text-black",
      },
      size: {
        sm: "h-9 rounded-lg px-4 text-sm",
        md: "h-11 rounded-xl px-6 text-sm",
        lg: "h-12 rounded-xl px-7 text-[15px]",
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
        <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5" />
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