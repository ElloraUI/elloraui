"use client";
import * as React from "react";

import {
  Button,
  ButtonGroup,
  IconButton,
  type IconButtonProps,
} from "@elloraui/ui";

import { ArrowRight } from "lucide-react";
import Link from "next/link";

function Row(props: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3" {...props} />
  );
}

export function ButtonVariants() {
  return (
    <Row>
      <Button>Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="soft">Soft</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
    </Row>
  );
}

const effects = [
  { value: "liquid", label: "Liquid" },
  { value: "ripple", label: "Ripple" },
  { value: "shine", label: "Shine" },
  { value: "spotlight", label: "Spotlight" },
  { value: "magnetic", label: "Magnetic" },
  { value: "glass", label: "Glass" },
  { value: "lift", label: "Lift" },
  { value: "pulse", label: "Pulse" },
  { value: "orbit", label: "Orbit" },
  { value: "fill", label: "Fill" },
] as const;

export function ButtonEffects() {
  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="grid w-full max-w-[560px] grid-cols-2 gap-x-3 gap-y-3 sm:grid-cols-5">
        {effects.map(({ value, label }) => (
          <Button key={value} effect={value} size="sm">
            {label}
          </Button>
        ))}
      </div>
      <p className="text-center text-xs text-faint">
        Hover, focus or click an action to see its response.
      </p>
    </div>
  );
}

export function ButtonEffectVariants() {
  return (
    <Row>
      <Button variant="secondary" effect="shine">
        Shine
      </Button>
      <Button variant="soft" effect="spotlight">
        Spotlight
      </Button>
      <Button variant="outline" effect="lift">
        Lift
      </Button>
      <Button variant="danger" effect="pulse">
        Delete project
      </Button>
    </Row>
  );
}

export function ButtonSizes() {
  return (
    <Row>
      <Button size="xs">Extra small</Button>
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
    </Row>
  );
}

export function ButtonDisabled() {
  return (
    <Row>
      <Button disabled>Disabled</Button>
      <Button variant="secondary" disabled>
        Disabled
      </Button>
      <Button variant="ghost" disabled>
        Disabled
      </Button>
    </Row>
  );
}

export function ButtonLoading() {
  const [loading, setLoading] = React.useState(false);

  return (
    <Row>
      <Button
        loading={loading}
        onClick={() => {
          setLoading(true);
          window.setTimeout(() => setLoading(false), 1600);
        }}
      >
        {loading ? "Saving…" : "Save changes"}
      </Button>

      <Button variant="outline" loading>
        Loading…
      </Button>
    </Row>
  );
}

export function ButtonWithIcon() {
  return (
    <Row>
      <Button>
        Continue
        <ArrowRight className="size-4" />
      </Button>
      <Button variant="ghost" asChild>
        <Link href="/components/button">
          Read the docs
          <ArrowRight className="size-4" />
        </Link>
      </Button>
    </Row>
  );
}

export function IconButtonVariants() {
  return (
    <Row>
      <ButtonIconDemo variant="solid" label="Solid" />
      <ButtonIconDemo variant="soft" label="Soft" />
      <ButtonIconDemo variant="outline" label="Outline" />
      <ButtonIconDemo variant="ghost" label="Ghost" />
    </Row>
  );
}

function ButtonIconDemo({
  variant,
  label,
}: {
  variant: NonNullable<IconButtonProps["variant"]>;
  label: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      <IconButton variant={variant} aria-label={label}>
        <StarIcon />
      </IconButton>
      <span className="text-xs text-faint">{label}</span>
    </div>
  );
}

function StarIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <path d="M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6-5.3-2.9L6.7 19.6l1.1-6L3.4 9.4l6-.8z" />
    </svg>
  );
}

export function ButtonGroupDemo() {
  return (
    <Row>
      <ButtonGroup label="Text alignment" attached>
        <Button variant="outline" size="sm">
          Left
        </Button>
        <Button variant="outline" size="sm">
          Center
        </Button>
        <Button variant="outline" size="sm">
          Right
        </Button>
      </ButtonGroup>

      <ButtonGroup label="View mode">
        <Button variant="soft" size="sm">
          Grid
        </Button>
        <Button variant="soft" size="sm">
          List
        </Button>
      </ButtonGroup>
    </Row>
  );
}

export function ButtonGroupVertical() {
  return (
    <ButtonGroup orientation="vertical" label="Actions" attached className="w-40">
      <Button variant="outline" size="sm" className="w-full">
        Copy link
      </Button>
      <Button variant="outline" size="sm" className="w-full">
        Edit
      </Button>
      <Button variant="outline" size="sm" className="w-full">
        Delete
      </Button>
    </ButtonGroup>
  );
}