import * as React from "react";

import { cn } from "../lib/cn";
import { Badge } from "./badge";
import {
  cardMediaAspect,
  cardMediaImage,
  cardMediaZoom,
} from "../lib/card-media";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardTitle,
  cardPaddingClass,
  type CardPadding,
} from "./card";

/**
 * ProductCard — a product card: image, name, description, price/category,
 * optional badge and action. Flexible presentation without excessive
 * variants; the image slot is framework-agnostic.
 */

export interface ProductCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Product image element (`next/image`, `<img>` or a component). */
  image?: React.ReactNode;
  /** Aspect ratio of the image frame. */
  imageAspect?: keyof typeof cardMediaAspect;
  /** Product name. */
  name: string;
  /** Short description. */
  description?: string;
  /** Price, e.g. "$49". */
  price?: string;
  /** Category or label shown above the price. */
  category?: string;
  /** Optional badge rendered above the name. */
  badge?: string;
  /** Optional action (e.g. a `Button`). */
  action?: React.ReactNode;
  /** Card padding scale. */
  padding?: CardPadding;
}

export function ProductCard({
  className,
  style,
  image,
  imageAspect = "square",
  name,
  description,
  price,
  category,
  badge,
  action,
  padding = "md",
  ...props
}: ProductCardProps) {
  const aspectClass = cardMediaAspect[imageAspect ?? "square"];

  return (
    <Card
      padding="none"
      className={cn(
        "overflow-hidden transition-[border-color,box-shadow] duration-base ease-standard",
        "hover:border-line-strong hover:shadow-sm focus-within:border-line-strong",
        className
      )}
      style={style}
      {...props}
    >
      {image && (
        <div className={cn("group relative overflow-hidden", aspectClass)}>
          <div className={cn("size-full", cardMediaImage, cardMediaZoom)}>
            {image}
          </div>
        </div>
      )}
      <CardContent className={cardPaddingClass[padding]}>
        {badge && (
          <Badge variant="soft" className="mb-2 w-fit">
            {badge}
          </Badge>
        )}
        <CardTitle className="mb-1">{name}</CardTitle>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {category && (
            <span className="text-xs font-medium text-muted">{category}</span>
          )}
          {price && <span className="text-base font-medium">{price}</span>}
        </div>
        {description && <CardDescription>{description}</CardDescription>}
        {action && <CardFooter>{action}</CardFooter>}
      </CardContent>
    </Card>
  );
}
