"use client";
import * as React from "react";

import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  CardBody,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Progress,
  Separator,
  Skeleton,
  Label,
  Select,
  SkeletonHandoff,
  Spinner,
  TextMorph,
  Toast,
  ToastStack,
  toast,
  type ToastPosition,
} from "@elloraui/ui";

import {
  ChevronLeft,
  ChevronRight,
  Info,
  TriangleAlert,
} from "lucide-react";

import { workspaceDigest } from "./skeleton-handoff.data";
import { releasePhrases, textMorphCopy } from "./text-morph.data";
import { toastMessages, toastPositions } from "./toast-stack.data";

function Row(props: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3" {...props} />
  );
}

export function BadgeVariants() {
  return (
    <Row>
      <Badge variant="solid">Solid</Badge>
      <Badge variant="soft">Soft</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="neutral">Neutral</Badge>
    </Row>
  );
}

export function BadgeDot() {
  return (
    <Row>
      <Badge variant="soft" dot>
        Ready
      </Badge>
      <Badge variant="outline" dot>
        Preview
      </Badge>
      <Badge variant="neutral" dot>
        Archived
      </Badge>
    </Row>
  );
}

export function BadgeSizes() {
  return (
    <Row>
      <Badge size="sm">Small</Badge>
      <Badge size="md">Medium</Badge>
      <Badge size="lg">Large</Badge>
    </Row>
  );
}

export function AlertVariants() {
  return (
    <div className="grid w-full max-w-md gap-3">
      <Alert variant="info" title="We added dark mode">
        It follows your system preference until you override it in settings.
      </Alert>
      <Alert variant="warning" title="Plan limits" icon={<TriangleAlert className="text-foreground" />}>
        You are at 90% of your monthly API quota. It resets on the 1st.
      </Alert>
      <Alert variant="danger" title="Deploy failed">
        The build failed on the static export step. Check the logs to retry.
      </Alert>
      <Alert
        variant="default"
        icon={<Info className="text-faint" />}
      >
        ElloraUI is free while in beta. No card required.
      </Alert>
    </div>
  );
}

export function ProgressDeterminate() {
  const [value, setValue] = React.useState(62);

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setValue((current) => {
        const next = current + 7;
        return next > 100 ? 0 : next;
      });
    }, 1800);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="w-full max-w-sm">
      <div className="mb-2 flex items-center justify-between text-[13px]">
        <span className="text-muted">Uploading 12 files…</span>
        <span className="font-mono tabular-nums text-faint">{value}%</span>
      </div>
      <Progress value={value} aria-label="Upload progress" />
    </div>
  );
}

export function ProgressDeterminateStatic() {
  return (
    <Row>
      <div className="flex w-full max-w-sm flex-col gap-4">
        <Progress value={24} aria-label="Storage used" />
        <Progress value={62} size="lg" aria-label="Upload progress" />
      </div>
    </Row>
  );
}

export function ProgressIndeterminate() {
  return (
    <Row>
      <div className="w-full max-w-sm">
        <Progress indeterminate aria-label="Syncing" />
      </div>
    </Row>
  );
}

export function SkeletonCard() {
  return (
    <div className="w-full max-w-xs">
      <div className="rounded-xl border border-line bg-surface p-5">
        <div className="flex items-center gap-3">
          <Skeleton shape="circle" className="size-10" />
          <div className="flex-1 space-y-2">
            <Skeleton shape="text" className="w-1/2" />
            <Skeleton shape="text" className="w-1/3" />
          </div>
        </div>
        <div className="mt-5 space-y-2.5">
          <Skeleton shape="text" />
          <Skeleton shape="text" className="w-4/5" />
          <Skeleton shape="text" className="w-3/5" />
        </div>
        <div className="mt-6 flex gap-2">
          <Skeleton className="h-8 w-full rounded-md" />
          <Skeleton className="h-8 w-full rounded-md" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonVariants() {
  return (
    <Row>
      <Skeleton className="size-16" shape="circle" />
      <Skeleton className="h-16 w-16 rounded-lg" />
      <div className="flex w-40 flex-col gap-3">
        <Skeleton shape="text" className="h-4" />
        <Skeleton shape="text" className="h-4 w-3/4" />
      </div>
      <Skeleton shape="text" className="w-44" />
    </Row>
  );
}

export function SpinnerSizes() {
  return (
    <Row>
      <Spinner size="xs" />
      <Spinner size="sm" />
      <Spinner size="md" />
      <Spinner size="lg" />
      <Spinner size="xl" />
    </Row>
  );
}

export function SpinnerLabeled() {
  return (
    <div className="flex items-center gap-2.5 text-sm text-muted">
      <Spinner size="sm" />
      Signing you in…
    </div>
  );
}

export function AvatarSizes() {
  return (
    <Row>
      <Avatar size="xs" fallback="SX" aria-label="Shivam" />
      <Avatar size="sm" fallback="SX" aria-label="Shivam" />
      <Avatar size="md" fallback="SX" aria-label="Shivam" />
      <Avatar size="lg" fallback="SX" aria-label="Shivam" />
      <Avatar size="xl" fallback="SX" aria-label="Shivam" />
    </Row>
  );
}

export function AvatarFallback() {
  return (
    <Row>
      <Avatar
        src="/logos/logo.png"
        fallback="EL"
        aria-label="ElloraUI logo"
        className="bg-white"
      />
      <Avatar aria-label="MK" className="bg-soft" />
      <Avatar aria-label="?" shape="rounded" fallback="★" className="bg-soft" />
    </Row>
  );
}

export function CardDemo() {
  return (
    <Row>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <div>
            <CardTitle>Usage this month</CardTitle>
            <CardDescription>Across all your workspaces.</CardDescription>
          </div>
          <Badge variant="soft">+12%</Badge>
        </CardHeader>
        <CardBody>
          <div className="flex items-end gap-2">
            <span className="text-3xl font-medium tracking-[-0.03em] text-foreground">
              $1,248
            </span>
            <span className="mb-1 text-sm text-faint">vs $1,114 last month</span>
          </div>
          <div className="mt-5">
            <Progress value={68} aria-label="Plan usage" />
          </div>
        </CardBody>
        <Separator className="my-5" />
        <CardFooter>
          <Button variant="outline" size="sm">
            View invoice
          </Button>
          <Button size="sm">Upgrade</Button>
        </CardFooter>
      </Card>
    </Row>
  );
}

export function CardInteractive() {
  return (
    <Row>
      <Card variant="interactive" className="w-full max-w-xs p-6">
        <CardTitle>Read the docs</CardTitle>
        <CardDescription>
          Everything from tokens to the full component API.
        </CardDescription>
      </Card>
    </Row>
  );
}

export function SeparatorHorizontal() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4 text-sm text-muted">
      <div className="flex items-center justify-between">
        <span>Workspace</span>
        <span className="text-faint">Veronika &amp; co</span>
      </div>
      <Separator />
      <div className="flex items-center justify-between">
        <span>Members</span>
        <span className="text-faint">8</span>
      </div>
      <Separator />
      <div className="flex items-center justify-between">
        <span>Storage</span>
        <span className="text-faint">2.4 GB of 5 GB</span>
      </div>
    </div>
  );
}

export function SeparatorVertical() {
  return (
    <div className="flex h-36 items-stretch justify-center gap-4 text-sm text-muted sm:gap-6">
      <span className="flex items-center">Files</span>
      <Separator orientation="vertical" />
      <span className="flex items-center">Activity</span>
      <Separator orientation="vertical" />
      <span className="flex items-center">Members</span>
    </div>
  );
}
export function ToastDemo() {
  const [variant, setVariant] = React.useState<
    "info" | "success" | "warning" | "error"
  >("success");
  const [open, setOpen] = React.useState(true);

  const messages = {
    info: {
      title: "Sync in progress",
      description: "Three files are uploading in the background.",
    },
    success: {
      title: "Settings saved",
      description: "Your changes are live across the team.",
    },
    warning: {
      title: "Approaching the plan limit",
      description: "You have used 90% of this month's quota.",
    },
    error: {
      title: "Deploy failed",
      description: "The build failed on the static export step.",
    },
  } as const;

  return (
    <div className="w-full max-w-sm space-y-3">
      <div className="flex flex-wrap justify-center gap-2">
        {(["info", "success", "warning", "error"] as const).map((value) => (
          <Button
            key={value}
            size="sm"
            variant={variant === value ? "soft" : "outline"}
            onClick={() => {
              setVariant(value);
              setOpen(true);
            }}
          >
            {value}
          </Button>
        ))}
      </div>

      <Toast
        open={open}
        onOpenChange={setOpen}
        variant={variant}
        title={messages[variant].title}
        description={messages[variant].description}
      />
    </div>
  );
}

export function SkeletonHandoffDemo() {
  const [loading, setLoading] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    []
  );

  const refresh = () => {
    setLoading(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setLoading(false);
      timerRef.current = null;
    }, 1400);
  };

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SkeletonHandoff loading={loading} className="w-full" lines={3}>
        <article className="rounded-xl border border-line bg-surface p-5">
          <h3 className="text-sm font-medium tracking-tight text-foreground">
            {workspaceDigest.title}
          </h3>
          <p className="mt-1 text-xs text-faint">{workspaceDigest.meta}</p>
          <p className="mt-3 text-sm leading-6 text-muted">
            {workspaceDigest.summary}
          </p>
          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4">
            {workspaceDigest.metrics.map((metric) => (
              <div key={metric.label}>
                <dt className="text-xs text-faint">{metric.label}</dt>
                <dd className="mt-0.5 font-mono text-sm tabular-nums text-foreground">
                  {metric.value}
                </dd>
              </div>
            ))}
          </dl>
        </article>
      </SkeletonHandoff>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs leading-5 text-faint">
          Both layers share one grid cell, so nothing jumps on handoff.
        </p>
        <Button
          size="sm"
          variant="outline"
          onClick={refresh}
          disabled={loading}
        >
          {loading ? "Refreshing…" : "Refresh digest"}
        </Button>
      </div>
    </div>
  );
}


export function TextMorphDemo() {
  const [index, setIndex] = React.useState(0);
  const phrase = releasePhrases[index] ?? releasePhrases[0];

  const move = (step: number) => {
    setIndex(
      (current) =>
        (current + step + releasePhrases.length) % releasePhrases.length
    );
  };

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-5 rounded-2xl border border-line bg-surface p-5 text-center sm:p-6">
      <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.12em] text-faint">
        <span className="size-1.5 rounded-full bg-foreground/50" aria-hidden="true" />
        {textMorphCopy.eyebrow}
      </div>

      <div className="flex min-h-[4.5rem] w-full items-center justify-center">
        <TextMorph
          as="p"
          text={phrase.text}
          announce
          className="text-balance text-xl font-medium leading-8 tracking-[-0.02em] text-foreground sm:text-2xl"
        />
      </div>

      <div className="flex w-full items-center justify-between gap-3">
        <Button
          size="sm"
          variant="outline"
          className="min-h-11 min-w-11 px-2.5"
          onClick={() => move(-1)}
          aria-label="Previous status"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Button>
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs font-medium text-foreground">
            {phrase.label}
          </span>
          <span className="font-mono text-[11px] tabular-nums text-faint">
            {index + 1} / {releasePhrases.length}
          </span>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="min-h-11 px-3"
          onClick={() => move(1)}
        >
          Next status
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>

      <p className="max-w-xs text-xs leading-5 text-faint">
        {textMorphCopy.helper}
      </p>
    </div>
  );
}

export function ToastStackDemo() {
  const [position, setPosition] = React.useState<ToastPosition>("bottom-right");
  const timersRef = React.useRef<Set<number>>(new Set());

  React.useEffect(
    () => () => {
      for (const timer of timersRef.current) window.clearTimeout(timer);
      timersRef.current.clear();
    },
    []
  );

  const publish = () => {
    const pending = new Promise<string>((resolve) => {
      const timer = window.setTimeout(() => {
        timersRef.current.delete(timer);
        resolve("2.4.0");
      }, 1800);
      timersRef.current.add(timer);
    });

    void toast.promise(pending, {
      loading: toastMessages.publish.loading,
      success: toastMessages.publish.success,
      error: toastMessages.publish.error,
    });
  };

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="rounded-2xl border border-line bg-surface p-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-faint">
          Notifications
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            className="min-h-11"
            onClick={() =>
              toast.success(toastMessages.saved.title, {
                description: toastMessages.saved.description,
              })
            }
          >
            Saved view
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="min-h-11"
            onClick={() =>
              toast({
                title: toastMessages.deleted.title,
                description: toastMessages.deleted.description,
                duration: 6000,
                action: {
                  label: "Undo",
                  onClick: () => {
                    toast.success(toastMessages.restored.title, {
                      description: toastMessages.restored.description,
                    });
                  },
                },
              })
            }
          >
            Delete draft
          </Button>
          <Button size="sm" className="min-h-11" onClick={publish}>
            Publish release
          </Button>
        </div>

        <div className="mt-4 flex max-w-[14rem] flex-col gap-1.5">
          <Label
            htmlFor="toast-demo-position"
            className="text-xs text-muted"
          >
            Notification corner
          </Label>
          <Select
            id="toast-demo-position"
            value={position}
            onChange={(event) =>
              setPosition(event.target.value as ToastPosition)
            }
            className="h-11"
          >
            {toastPositions.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </Select>
        </div>

        <p className="mt-4 text-xs leading-5 text-faint">
          Hover a toast to hold its timer. Press{" "}
          <kbd className="rounded border border-line bg-soft px-1 font-mono text-[10px] text-muted">
            Alt
          </kbd>{" "}
          +{" "}
          <kbd className="rounded border border-line bg-soft px-1 font-mono text-[10px] text-muted">
            T
          </kbd>{" "}
          to focus the newest toast, then Escape to dismiss it.
        </p>
      </div>

      <p className="text-center text-xs leading-5 text-faint">
        The newest three stay visible; extra toasts wait in a FIFO queue.
      </p>

      <ToastStack position={position} />
    </div>
  );
}
