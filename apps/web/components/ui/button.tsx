import { cva, type VariantProps } from "class-variance-authority";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/cn";

export const buttonVariants = cva(
  "group/button inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium outline-none transition-[background-color,color,border-color,box-shadow,transform,opacity,filter] duration-200 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        primary:
          "bg-foreground text-background hover:bg-foreground/90",
        glow:
          "bg-foreground text-background shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_10px_36px_-10px_rgba(96,165,250,0.5),0_10px_44px_-14px_rgba(244,114,182,0.35)] hover:bg-foreground/90 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_12px_44px_-8px_rgba(96,165,250,0.55),0_12px_52px_-12px_rgba(244,114,182,0.4)]",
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