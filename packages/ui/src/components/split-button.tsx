"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Button, type ButtonProps } from "./button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { cn } from "../lib/cn";

/** One action inside the SplitButton menu. */
export interface SplitButtonMenuItem {
  /** Menu item label. */
  label: string;
  /** Optional leading icon. */
  icon?: LucideIcon;
  /** Invoked when the item is selected. */
  onSelect?: () => void;
  /** Destructive styling and emphasis. */
  danger?: boolean;
  /** Disabled state. */
  disabled?: boolean;
  /** Render a hairline separator above this item. */
  separatorBefore?: boolean;
}

export interface SplitButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Label of the primary action. */
  children: React.ReactNode;
  /** Menu actions shown from the chevron segment. */
  menuItems: SplitButtonMenuItem[];
  /** Accessible label for the chevron trigger. */
  menuLabel?: string;
  /** Button visual variant for both segments. */
  variant?: ButtonProps["variant"];
  /** Button size for both segments. */
  size?: ButtonProps["size"];
  /** Which edge of the chevron the menu aligns to. */
  align?: "start" | "end";
}

/**
 * SplitButton — a primary action paired with a chevron menu built on the
 * DropdownMenu primitives. Both segments share a hairline divider and a
 * combined focus ring; the menu scales in from the chevron corner.
 */
export const SplitButton = React.forwardRef<HTMLButtonElement, SplitButtonProps>(
  function SplitButton(
    {
      className,
      children,
      menuItems,
      menuLabel = "More options",
      variant = "primary",
      size = "md",
      align = "end",
      onClick,
      disabled,
      type = "button",
      ...props
    },
    ref
  ) {
    const origin = align === "end" ? "top right" : "top left";
    return (
      <DropdownMenu>
        <div
          className={cn(
            "inline-flex items-stretch rounded-lg has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-foreground",
            className
          )}
        >
          <Button
            ref={ref}
            type={type}
            variant={variant}
            size={size}
            disabled={disabled}
            onClick={onClick}
            className="rounded-r-none pr-3.5 focus-visible:outline-none"
            {...props}
          >
            {children}
          </Button>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant={variant}
              size={size}
              disabled={disabled}
              aria-label={menuLabel}
              className={cn(
                "rounded-l-none border-l border-l-line/80 px-2.5 focus-visible:outline-none",
                variant === "primary" && "border-l-background/20"
              )}
            >
              <ChevronDown className="size-4" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
        </div>
        <DropdownMenuContent
          align={align}
          placement={align === "end" ? "bottom-end" : "bottom-start"}
          style={{ ["--floating-origin" as string]: origin }}
          className="min-w-52"
        >
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <React.Fragment key={`${item.label}-${index}`}>
                {item.separatorBefore ? <DropdownMenuSeparator /> : null}
                <DropdownMenuItem
                  variant={item.danger ? "danger" : "default"}
                  disabled={item.disabled}
                  onSelect={item.onSelect}
                >
                  {Icon ? <Icon className="size-4" aria-hidden="true" /> : null}
                  {item.label}
                </DropdownMenuItem>
              </React.Fragment>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }
);
