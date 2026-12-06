"use client";
import * as React from "react";

import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
  ScrollArea,
} from "@elloraui/ui";

import { Settings2, Plus, Minus } from "lucide-react";

export function AccordionSingle() {
  return (
    <Accordion type="single" defaultValue="item-1">
      <AccordionItem value="item-1">
        <AccordionTrigger>What is ElloraUI?</AccordionTrigger>
        <AccordionContent>
          A copy-and-own React component system — typed, accessible and free.
          Every component reads from the same design tokens.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>How do I install it?</AccordionTrigger>
        <AccordionContent>
          Add components with the CLI:{" "}
          <code className="rounded bg-soft px-1.5 py-0.5 font-mono text-xs">
            pnpm dlx @elloraui/cli add button
          </code>{" "}
          and they land in your repo, ready to edit.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-3">
        <AccordionTrigger>Is it free?</AccordionTrigger>
        <AccordionContent>
          Yes — every component in the catalog is free and MIT-licensed.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

export function AccordionMultiple() {
  return (
    <Accordion type="multiple" defaultValue={["panel-a"]}>
      <AccordionItem value="panel-a">
        <AccordionTrigger className="justify-start gap-3">
          <Settings2 className="size-4 text-faint" /> Appearance
        </AccordionTrigger>
        <AccordionContent>Theme, radius and density preferences.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="panel-b">
        <AccordionTrigger className="justify-start gap-3">
          <Settings2 className="size-4 text-faint" /> Notifications
        </AccordionTrigger>
        <AccordionContent>Email digests, mentions and alerts.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="panel-c">
        <AccordionTrigger className="justify-start gap-3">
          <Settings2 className="size-4 text-faint" /> Privacy
        </AccordionTrigger>
        <AccordionContent>Data sharing, exports and consent.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

export function CollapsibleBasic() {
  const [open, setOpen] = React.useState(true);
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="max-w-md">
      <CollapsibleTrigger className="rounded-lg border border-line bg-surface px-4 py-3 text-left w-full transition-colors hover:border-line-strong">
        <span className="flex items-center justify-between font-medium text-foreground">
          Why this plan is right for you
          <span className="ml-2 inline-flex items-center justify-center rounded-full bg-soft size-6">
            {open ? (
              <Minus className="size-3.5 text-muted" />
            ) : (
              <Plus className="size-3.5 text-muted" />
            )}
          </span>
        </span>
      </CollapsibleTrigger>
      <CollapsibleContent>
        Teammate activity, custom domains, priority support and a 99.9% SLA —
        included on the Pro plan from day one.
      </CollapsibleContent>
    </Collapsible>
  );
}

export function ScrollAreaBasic() {
  return (
    <ScrollArea className="h-48 w-full max-w-md rounded-xl border border-line bg-surface">
      <div className="space-y-2 p-4 text-sm leading-6 text-muted">
        {Array.from({ length: 14 }, (_, index) => (
          <p key={index}>
            Line {index + 1} — the native scrollbar is replaced with a slim
            style-matched thumb that only appears when the content overflows.
          </p>
        ))}
      </div>
    </ScrollArea>
  );
}

export function ScrollAreaHorizontal() {
  return (
    <ScrollArea orientation="horizontal" className="w-full max-w-md">
      <div className="flex w-[720px] gap-3 p-1">
        {Array.from({ length: 10 }, (_, index) => (
          <div
            key={index}
            className="flex h-24 w-40 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-sm text-muted"
          >
            Card {index + 1}
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}