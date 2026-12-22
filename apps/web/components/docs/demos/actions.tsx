"use client";

import * as React from "react";

import {
  AsyncButton,
  Button,
  ButtonToProgress,
  CopyButton,
  HoldToConfirmButton,
  LiquidHeart,
  MagneticButton,
  ReactionButton,
  ShimmerBorderButton,
  SlideToConfirm,
  SpeedDialFab,
  SplitButton,
  type ReactionChange,
} from "@elloraui/ui";

import {
  CalendarPlus,
  Globe,
  Rocket,
  RotateCcw,
  Trash2,
  Upload,
  UserPlus,
} from "lucide-react";

import { reportExportJob, usageSyncJob } from "./button-to-progress.data";
import { heartFixture } from "./liquid-heart.data";

export function MagneticButtonDemo() {
  return (
    <div className="flex min-h-40 w-full max-w-lg flex-col items-center justify-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <MagneticButton>Deploy changes</MagneticButton>
        <MagneticButton variant="outline" strength={0.18}>
          Preview
        </MagneticButton>
      </div>
      <p className="text-xs text-faint">
        Move the pointer near a button; the label travels slightly farther than
        its container.
      </p>
    </div>
  );
}

export function ShimmerBorderButtonDemo() {
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <ShimmerBorderButton>Generate report</ShimmerBorderButton>
        <ShimmerBorderButton
          variant="primary"
          speed={2.2}
          trigger="always"
          colorFrom="var(--faint)"
          colorTo="var(--foreground)"
        >
          Sync workspace
        </ShimmerBorderButton>
      </div>
      <p className="text-xs text-faint">
        Hover the first button to run its sweep; the second runs continuously.
      </p>
    </div>
  );
}

export function HoldToConfirmButtonDemo() {
  const [result, setResult] = React.useState("Nothing deleted yet");
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-4">
      <HoldToConfirmButton
        label="Hold to delete project"
        confirmedLabel="Project deleted"
        onConfirm={() => setResult("Project deleted")}
      />
      <p className="text-xs text-faint" role="status">
        {result}
      </p>
      <p className="max-w-sm text-center text-xs leading-5 text-faint">
        Press and hold with a pointer, or hold Space or Enter while focused.
        Release early and progress reverses quickly.
      </p>
    </div>
  );
}

export function SlideToConfirmDemo() {
  const [result, setResult] = React.useState("Not deployed");
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-4">
      <SlideToConfirm
        label="Slide to deploy"
        confirmedLabel="Deployment started"
        onConfirm={() => setResult("Deployment started")}
      />
      <p className="text-xs text-faint" role="status">
        {result}
      </p>
      <p className="max-w-sm text-center text-xs leading-5 text-faint">
        Drag with a pointer, or focus the thumb and use arrow keys, End, then
        Enter. Early release springs back to the start.
      </p>
    </div>
  );
}

export function AsyncButtonDemo() {
  const [result, setResult] = React.useState("No request yet");
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <AsyncButton
          loadingLabel="Saving…"
          successLabel="Saved"
          onClick={async () => {
            setResult("Saving changes");
            await new Promise((resolve) => window.setTimeout(resolve, 1200));
            setResult("Changes saved");
          }}
        >
          Save changes
        </AsyncButton>
        <AsyncButton
          variant="outline"
          loadingLabel="Publishing…"
          successLabel="Published"
          errorLabel="Retry publish"
          onClick={async () => {
            setResult("Publishing");
            try {
              await new Promise((_, reject) =>
                window.setTimeout(() => reject(new Error("Offline")), 1100)
              );
            } catch (error) {
              setResult("Publish failed");
              throw error;
            }
          }}
        >
          Publish
        </AsyncButton>
      </div>
      <p className="text-xs text-faint" role="status">
        {result}
      </p>
    </div>
  );
}

export function CopyButtonDemo() {
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <CopyButton value="pnpm dlx @elloraui/cli add copy-button" />
        <CopyButton
          variant="icon"
          value="npm_config_registry=https://registry.npmjs.org"
        />
        <CopyButton
          variant="inline-code"
          value="pnpm add @elloraui/ui"
        />
      </div>
      <p className="text-xs text-faint">
        Each control resets after 1.6 seconds and falls back to a selection copy
        when the Clipboard API is unavailable.
      </p>
    </div>
  );
}

export function SplitButtonDemo() {
  const [message, setMessage] = React.useState("Ready");
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-4">
      <SplitButton
        onClick={() => setMessage("Deploying to production")}
        menuItems={[
          {
            label: "Deploy to staging",
            icon: Rocket,
            onSelect: () => setMessage("Deploying to staging"),
          },
          {
            label: "Deploy to preview",
            icon: Globe,
            onSelect: () => setMessage("Deploying to preview"),
          },
          {
            label: "Rollback release",
            icon: RotateCcw,
            separatorBefore: true,
            onSelect: () => setMessage("Rollback requested"),
          },
          {
            label: "Delete deployment",
            icon: Trash2,
            danger: true,
            onSelect: () => setMessage("Deployment deleted"),
          },
        ]}
      >
        Deploy
      </SplitButton>
      <p className="text-xs text-faint" role="status">
        {message}
      </p>
    </div>
  );
}

export function SpeedDialFabDemo() {
  return (
    <div className="relative h-72 w-full max-w-md overflow-hidden rounded-xl border border-line bg-background">
      <div aria-hidden="true" className="dot-grid absolute inset-0 opacity-50" />
      <div className="absolute bottom-6 left-6 max-w-[190px]">
        <p className="text-sm font-medium text-foreground">Quick actions</p>
        <p className="mt-1 text-xs leading-5 text-faint">
          Open the dial, tab to an action, or press Escape to return focus.
        </p>
      </div>
      <SpeedDialFab
        fixed={false}
        direction="arc"
        scrim={false}
        label="Project actions"
        actions={[
          {
            id: "deploy",
            label: "New deployment",
            icon: Rocket,
          },
          {
            id: "upload",
            label: "Upload build",
            icon: Upload,
          },
          {
            id: "invite",
            label: "Invite teammate",
            icon: UserPlus,
          },
          {
            id: "schedule",
            label: "Schedule release",
            icon: CalendarPlus,
          },
        ]}
        className="absolute bottom-6 right-6"
      />
    </div>
  );
}

export function ReactionButtonDemo() {
  const [reaction, setReaction] = React.useState<ReactionChange>({
    active: false,
    count: 128,
  });
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-4">
      <div className="flex items-center gap-3">
        <ReactionButton
          count={reaction.count}
          active={reaction.active}
          onChange={setReaction}
          label="Like"
        />
        <Button variant="ghost" size="sm">
          Share
        </Button>
      </div>
      <p className="text-xs text-faint" role="status">
        {reaction.active ? "Liked" : "Not liked"} · {reaction.count} reactions
      </p>
    </div>
  );
}

export function ButtonToProgressDemo() {
  const [result, setResult] = React.useState("");
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <ButtonToProgress
          {...reportExportJob}
          onComplete={() => setResult("Report exported to Downloads")}
        />
        <ButtonToProgress
          {...usageSyncJob}
          variant="secondary"
          onComplete={() => setResult("Usage synced across 3 projects")}
        />
      </div>
      <p
        className="min-h-4 text-center text-xs text-faint"
        role="status"
        aria-live="polite"
      >
        {result || "Activate a button, then press Escape while it runs to cancel."}
      </p>
    </div>
  );
}

export function LiquidHeartDemo() {
  const [liked, setLiked] = React.useState(false);
  const count = heartFixture.baseCount + (liked ? 1 : 0);
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <div className="flex items-center gap-3">
        <LiquidHeart
          liked={liked}
          onLikedChange={setLiked}
          count={count}
          label={heartFixture.label}
        />
        <span className="text-sm text-muted">{heartFixture.caption}</span>
      </div>
      <p className="text-center text-xs leading-5 text-faint">
        Toggle with pointer, Space or Enter. The wave settles to a static fill
        under reduced motion.
      </p>
    </div>
  );
}
