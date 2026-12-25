"use client";
import * as React from "react";

import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
  DialogClose,
  Drawer,
  DrawerContent,
  Sheet,
  SheetContent,
  Popover,
  PopoverTrigger,
  PopoverContent,
  Tooltip,
  HoverCard,
  Button,
  IconButton,
  Input,
  Textarea,
  Badge,
  MorphingDialog,
  MorphingDialogDescription,
  MorphingDialogHero,
  MorphingDialogMeta,
  MorphingDialogTitle,
} from "@elloraui/ui";

import {
  X,
  Sparkles,
  Settings2,
  Info,
  ArrowRight,
  Sun,
  CreditCard,
  Bell,
  Check,
  Clock,
} from "lucide-react";
import Link from "next/link";

import { releaseDetail } from "./morphing-dialog.data";

export function DialogBasic() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open dialog</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share this project</DialogTitle>
            <DialogDescription>
              Send an invite link — anyone with it can view the workspace.
            </DialogDescription>
          </DialogHeader>
          <DialogBody>
            <Input placeholder="team@example.com" aria-label="Email to invite" />
          </DialogBody>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="ghost">Cancel</Button>
            </DialogClose>
            <Button onClick={() => setOpen(false)}>Send invite</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function DialogTriggerDemo() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Open with trigger</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm deletion</DialogTitle>
          <DialogDescription>
            This removes the workspace and everything in it. This action cannot
            be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Keep workspace</Button>
          </DialogClose>
          <Button variant="danger">Delete workspace</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function DrawerBasic() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open drawer</Button>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent>
          <DialogHeader>
            <DialogTitle>Add a widget</DialogTitle>
            <DialogDescription>
              Choose a widget to pin to your dashboard.
            </DialogDescription>
          </DialogHeader>
          <DialogBody className="space-y-2">
            {["Revenue chart", "Traffic map", "Health check"].map((item) => (
              <button
                key={item}
                type="button"
                className="flex w-full items-center justify-between rounded-lg border border-line px-4 py-3 text-left text-sm font-medium text-foreground transition-colors hover:border-line-strong hover:bg-soft"
              >
                {item} <ArrowRight className="size-4 text-faint" />
              </button>
            ))}
          </DialogBody>
        </DrawerContent>
      </Drawer>
    </>
  );
}

export function SheetBasic() {
  const [side, setSide] = React.useState<"left" | "right">("right");
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-3">
        <Button
          variant={side === "left" ? "primary" : "outline"}
          onClick={() => setSide("left")}
        >
          Left
        </Button>
        <Button
          variant={side === "right" ? "primary" : "outline"}
          onClick={() => setSide("right")}
        >
          Right
        </Button>
      </div>
      <Sheet>
        <SheetContent side={side} className="gap-0 p-0">
          <div className="flex items-center justify-between border-b border-line px-6 py-4">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Settings2 className="size-4" /> Settings
            </div>
          </div>
          <DialogBody className="space-y-4 p-6">
            <div>
              <p className="text-sm font-medium text-foreground">Theme</p>
              <p className="mt-1 text-sm text-muted">
                Choose how the app looks in this browser.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" size="sm">
                Light
              </Button>
              <Button variant="outline" size="sm">
                Dark
              </Button>
              <Button variant="soft" size="sm">
                System
              </Button>
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Notifications</p>
              <p className="mt-1 text-sm text-muted">
                Digests, mentions and security alerts.
              </p>
            </div>
          </DialogBody>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function PopoverBasic() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">
          Quick actions
          <Sparkles className="size-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72">
        <div className="space-y-1">
          {["New project", "Invite member", "Change theme", "Run report"].map(
            (action) => (
              <button
                key={action}
                type="button"
                className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm text-muted transition-colors hover:bg-soft hover:text-foreground"
              >
                <Sun className="size-4 text-faint" /> {action}
              </button>
            )
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function TooltipBasic() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <Tooltip content="Add a new note to this space">
        <Button variant="outline">Hover me</Button>
      </Tooltip>
      <Tooltip content="Settings" placement="top">
        <IconButton aria-label="Settings">
          <Settings2 className="size-4" />
        </IconButton>
      </Tooltip>
      <Tooltip content="Notifications — 3 unread" placement="bottom">
        <IconButton aria-label="Notifications">
          <Bell className="size-4" />
        </IconButton>
      </Tooltip>
    </div>
  );
}

export function HoverCardBasic() {
  return (
    <HoverCard
      placement="top"
      content={
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-soft text-foreground">
            <CreditCard className="size-5" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">
              Ellora — Pro plan
            </p>
            <p className="mt-1 text-xs leading-5 text-muted">
              Unlimited components, five seats and priority support. Renews on
              October 12.
            </p>
            <Link
              href="/components"
              className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-foreground hover:underline"
            >
              Manage plan <ArrowRight className="size-3" />
            </Link>
          </div>
        </div>
      }
    >
      <Badge variant="soft">@ellora/pro</Badge>
    </HoverCard>
  );
}

export function DialogForm() {
  const [open, setOpen] = React.useState(false);
  const [message, setMessage] = React.useState("");

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Info className="size-4" /> Report issue
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report an issue</DialogTitle>
            <DialogDescription>
              Tell us what went wrong — screenshots help.
            </DialogDescription>
          </DialogHeader>
          <DialogBody className="space-y-3">
            <Input placeholder="Component or page" aria-label="Issue location" />
            <Textarea
              placeholder="Describe the problem…"
              aria-label="Issue description"
              rows={3}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />
          </DialogBody>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="ghost">Cancel</Button>
            </DialogClose>
            <Button onClick={() => setOpen(false)}>Send report</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function OverlayCloseButtons() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)} variant="outline">
        Open with close button
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <button
            type="button"
            aria-label="Close"
            onClick={() => setOpen(false)}
            className="absolute right-4 top-4 inline-flex size-8 items-center justify-center rounded-md text-faint transition-colors hover:bg-soft hover:text-foreground"
          >
            <X className="size-4" />
          </button>
          <DialogHeader>
            <DialogTitle>Dismissible</DialogTitle>
            <DialogDescription>
              Escape, backdrop click and this button all close the dialog.
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ReleaseTimeline() {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 text-[11px] text-faint">
        <span className="font-mono">{releaseDetail.version}</span>
        <span>{releaseDetail.published}</span>
      </div>
      <div
        aria-hidden="true"
        className="flex h-2 overflow-hidden rounded-full bg-surface/80"
      >
        <span className="w-[64%] bg-foreground/80" />
        <span className="w-[24%] bg-foreground/40" />
        <span className="w-[12%] bg-foreground/20" />
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
        {releaseDetail.timings.map((timing) => (
          <span key={timing.label}>
            {timing.label}{" "}
            <span className="font-mono tabular-nums text-foreground">
              {timing.value}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function MorphingDialogReleaseDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
      <MorphingDialog
        closeLabel="Close release details"
        triggerClassName="rounded-2xl"
        trigger={
          <article className="overflow-hidden rounded-[var(--radius-xl)] border border-line bg-surface p-4 text-left sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <MorphingDialogMeta className="font-mono uppercase tracking-[0.08em]">
                {releaseDetail.eyebrow}
              </MorphingDialogMeta>
              <Badge variant="soft">{releaseDetail.status}</Badge>
            </div>
            <MorphingDialogTitle className="mt-2">
              {releaseDetail.title}
            </MorphingDialogTitle>
            <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-muted">
              {releaseDetail.summary}
            </p>
            <MorphingDialogHero className="mt-4 rounded-xl border border-line bg-soft p-3.5">
              <ReleaseTimeline />
            </MorphingDialogHero>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3 text-xs text-faint">
              <span>3 changes · 2 approvals</span>
              <span className="inline-flex items-center gap-1 font-medium text-foreground">
                Open release{" "}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </span>
            </div>
          </article>
        }
      >
        <div className="p-5 pt-16 sm:p-7 sm:pt-14">
          <MorphingDialogMeta className="font-mono uppercase tracking-[0.08em]">
            {releaseDetail.eyebrow} · {releaseDetail.version}
          </MorphingDialogMeta>
          <MorphingDialogTitle className="mt-2">
            {releaseDetail.title}
          </MorphingDialogTitle>
          <MorphingDialogDescription className="mt-3">
            {releaseDetail.summary}
          </MorphingDialogDescription>
          <MorphingDialogHero className="mt-5 rounded-xl border border-line bg-soft p-4">
            <ReleaseTimeline />
          </MorphingDialogHero>

          <dl className="mt-5 grid gap-2 sm:grid-cols-3">
            {releaseDetail.checks.map((check) => (
              <div
                key={check.label}
                className="rounded-lg border border-line bg-background p-3"
              >
                <dt className="text-[11px] uppercase tracking-[0.08em] text-faint">
                  {check.label}
                </dt>
                <dd className="mt-1 flex items-center gap-1.5 text-sm font-medium text-foreground">
                  <Check
                    className="size-3.5 shrink-0 text-success"
                    aria-hidden="true"
                  />
                  {check.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-6">
            <h3 className="text-xs font-medium uppercase tracking-[0.1em] text-faint">
              Changes
            </h3>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {releaseDetail.changes.map((change) => (
                <li key={change.id} className="flex items-start gap-3 py-3">
                  <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-md border border-line bg-soft text-muted">
                    <Clock className="size-3.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground">
                      {change.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-5 text-muted">
                      {change.detail}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-faint">
                      {change.commit} · {change.duration}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-5 text-xs leading-5 text-faint">
            Press Escape or click the scrim to close. On touch screens, drag the
            handle at the top down to dismiss.
          </p>
        </div>
      </MorphingDialog>
      <p className="text-center text-xs leading-5 text-faint">
        Open the card to watch its title, metadata and timeline travel into the
        dialog.
      </p>
    </div>
  );
}
