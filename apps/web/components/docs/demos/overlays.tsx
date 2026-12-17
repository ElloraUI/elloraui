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
} from "lucide-react";
import Link from "next/link";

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