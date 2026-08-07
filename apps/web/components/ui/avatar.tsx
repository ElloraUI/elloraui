import { cn } from "@/lib/cn";

export interface AvatarProps {
  src?: string;
  alt?: string;
  fallback: string;
  className?: string;
}

const FALLBACK_TONES = [
  "bg-soft text-foreground",
  "bg-soft-strong text-foreground",
  "bg-line-strong/50 text-foreground",
  "bg-accent text-accent-foreground",
];

export function Avatar({ src, alt = "", fallback, className }: AvatarProps) {
  const tone = FALLBACK_TONES[fallback.charCodeAt(0) % FALLBACK_TONES.length];

  return (
    <span
      className={cn(
        "inline-flex h-9 w-9 select-none items-center justify-center overflow-hidden rounded-full border border-line text-[11px] font-medium",
        tone,
        className
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="h-full w-full object-cover" />
      ) : (
        <span aria-hidden="true">{fallback}</span>
      )}
    </span>
  );
}

export interface AvatarStackProps {
  avatars: { src?: string; fallback: string }[];
  max?: number;
  className?: string;
}

export function AvatarStack({ avatars, max = 4, className }: AvatarStackProps) {
  const visible = avatars.slice(0, max);
  const remainder = avatars.length - visible.length;

  return (
    <div className={cn("flex -space-x-2.5", className)}>
      {visible.map((avatar, index) => (
        <Avatar key={index} src={avatar.src} fallback={avatar.fallback} />
      ))}

      {remainder > 0 && (
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-soft text-[11px] font-medium text-muted">
          +{remainder}
        </span>
      )}
    </div>
  );
}