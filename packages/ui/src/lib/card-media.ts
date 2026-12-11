/**
 * Shared media classes for cards that own an image slot.
 *
 * Consumers pass their own image element (including `next/image`), so the
 * card only supplies the frame and a hover transform. Keeping the class map
 * here makes ImageCard and ProductCard behave identically without coupling
 * either component to a framework image implementation.
 */

export type CardMediaAspect =
  | "video"
  | "square"
  | "wide"
  | "portrait"
  | "auto";

export const cardMediaAspect: Record<CardMediaAspect, string> = {
  video: "aspect-video",
  square: "aspect-square",
  wide: "aspect-[21/9]",
  portrait: "aspect-[4/5]",
  auto: "",
};

export const cardMediaImage =
  "size-full object-cover transition-transform duration-500 ease-standard motion-reduce:transition-none";

export const cardMediaZoom = "group-hover:scale-[1.04] motion-reduce:group-hover:scale-100";
