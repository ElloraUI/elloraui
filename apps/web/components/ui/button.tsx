import { cva, type VariantProps } from "class-variance-authority";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/cn";

export const buttonVariants = cva(
  "group/button inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium outline-none transition-[background-color,color,border-color,box-shadow,transform,opacity] duration-200 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.985]",
  {
    variants: {
      variant: {
        primary:
          "bg-accent text-accent-foreground hover:opacity-90",
        secondary:
          "border border-line-strong bg-surface text-foreground hover:border-foreground",
        soft: "bg-soft text-foreground hover:bg-soft-strong",
        outline:
          "border border-line text-muted hover:border-line-strong hover:text-foreground",
        ghost: "text-muted hover:bg-soft hover:text-foreground",
        inverse:
          "border border-background/30 text-background hover:bg-background/10",
        light: "bg-background text-foreground hover:opacity-90",
      },
      size: {
        xs: "h-8 rounded-md px-3 text-xs",
        sm: "h-9 px-4 text-sm",
        md: "h-10 px-5 text-sm",
        lg: "h-12 px-7 text-[15px]",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  href?: string;
  external?: boolean;
  arrow?: boolean;
}

export function Button({
  className,
  variant,
  size,
  href,
  external,
  arrow,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size }), className);

  const content = (
    <>
      <span>{children}</span>

      {arrow && (
        <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover/button:translate-x-0.5" />
      )}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={classes}
        {...(external
          ? { target: "_blank", rel: "noreferrer" }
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