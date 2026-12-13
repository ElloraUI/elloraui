import * as React from "react";

import { cn } from "../lib/cn";
import {
  cardMediaAspect,
  cardMediaImage,
  cardMediaZoom,
} from "../lib/card-media";
import { Badge } from "./badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  cardPaddingClass,
  type CardPadding,
} from "./card";

/**
 * ImageCard — a card that owns an image slot.
 *
 * The consumer supplies the image element (`next/image`, `<img>` or a
 * component), so ImageCard stays framework-agnostic. It only supplies the
 * frame, aspect ratio, hover zoom and layout.
 *
 * Arrangement: `top` (image above content, default) or `side` (image beside
 * content on medium viewports and up).
 */

export interface ImageCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** The image element — `next/image`, `<img>` or a component. */
  image?: React.ReactNode;
  /** Aspect ratio of the image frame. */
  aspect?: keyof typeof cardMediaAspect;
  /** `top` (default) or `side`. */
  imagePosition?: "top" | "side";
  /** Card title. */
  title?: string;
  /** Card description. */
  description?: string;
  /** Optional badge rendered above the title. */
  badge?: string;
  /** Optional footer action (e.g. a `Button`). */
  action?: React.ReactNode;
  /** Card padding scale. */
  padding?: CardPadding;
}

export function ImageCard({
  className,
  style,
  image,
  aspect = "wide",
  imagePosition = "top",
  title,
  description,
  badge,
  action,
  padding = "md",
  ...props
}: ImageCardProps) {
  const aspectClass = cardMediaAspect[aspect ?? "wide"];

  const header = (
    <CardHeader className="flex flex-col gap-1.5 pb-0">
      {badge && (
        <Badge variant="soft" className="w-fit">
          {badge}
        </Badge>
      )}
      {title && <CardTitle>{title}</CardTitle>}
      {description && <CardDescription>{description}</CardDescription>}
    </CardHeader>
  );

  if (imagePosition === "side") {
    return (
      <Card
        padding="none"
        className={cn(
          "overflow-hidden grid grid-cols-1 gap-0 md:grid-cols-12",
          className
        )}
        style={style}
        {...props}
      >
        <div className="group relative col-span-12 min-h-[260px] overflow-hidden md:col-span-5">
          <div className={cn("size-full", cardMediaImage, cardMediaZoom)}>
            {image}
          </div>
        </div>
        <div
          className={cn(
            "col-span-12 flex flex-col justify-between md:col-span-7",
            cardPaddingClass[padding]
          )}
        >
          {header}
          {action && <CardFooter className="mt-auto">{action}</CardFooter>}
        </div>
      </Card>
    );
  }

  return (
    <Card
      padding="none"
      className={cn("overflow-hidden", className)}
      style={style}
      {...props}
    >
      <div className={cn("group relative overflow-hidden", aspectClass)}>
        <div className={cn("size-full", cardMediaImage, cardMediaZoom)}>
          {image}
        </div>
      </div>
      <CardContent className={cardPaddingClass[padding]}>
        {header}
        {action && <CardFooter className="mt-4">{action}</CardFooter>}
      </CardContent>
    </Card>
  );
}
