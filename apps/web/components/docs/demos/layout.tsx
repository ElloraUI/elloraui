"use client";
import * as React from "react";

import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
  Badge,
  Button,
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
  CopyButton,
  Input,
  Label,
  MorphingPanel,
  Progress,
  ScrollArea,
  type MorphingPanelView,
} from "@elloraui/ui";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  Globe,
  Settings2,
  Plus,
  Minus,
} from "lucide-react";

import {
  connectDomainCopy,
  connectDomainSteps,
  dnsRecords,
  type ConnectDomainStepId,
} from "./morphing-panel.data";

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

const DOMAIN_PATTERN =
  /^(?!-)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i;

function isValidDomain(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 253) return false;
  return DOMAIN_PATTERN.test(trimmed);
}

function stepIndex(view: ConnectDomainStepId): number {
  return Math.max(
    0,
    connectDomainSteps.findIndex((step) => step.id === view)
  );
}

function StepLabel({ view }: { view: ConnectDomainStepId }) {
  const current = stepIndex(view);
  const step = connectDomainSteps[current];

  return (
    <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-faint">
      <span>
        Step {current + 1} / {connectDomainSteps.length}
      </span>
      <span aria-hidden="true" className="text-line-strong">
        ·
      </span>
      <span>{step.label}</span>
    </p>
  );
}

export function MorphingPanelDemo() {
  const [view, setView] = React.useState<ConnectDomainStepId>("domain");
  const [domain, setDomain] = React.useState("");
  const [error, setError] = React.useState("");
  const [progress, setProgress] = React.useState(0);
  const inputId = React.useId();
  const errorId = React.useId();

  React.useEffect(() => {
    if (view !== "verifying") return;

    const interval = window.setInterval(() => {
      setProgress((current) => Math.min(92, current + 11));
    }, 160);
    const timeout = window.setTimeout(() => {
      setProgress(100);
      setView("connected");
    }, 1700);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, [view]);

  const submitDomain = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = domain.trim().toLowerCase();
    if (!isValidDomain(next)) {
      setError(connectDomainCopy.domainError);
      return;
    }
    setDomain(next);
    setError("");
    setView("dns");
  };

  const startVerification = () => {
    setProgress(12);
    setView("verifying");
  };

  const resetFlow = () => {
    setDomain("");
    setError("");
    setProgress(0);
    setView("domain");
  };

  const views: MorphingPanelView[] = [
    {
      id: "domain",
      title: "Connect a domain",
      content: (
        <div className="w-[min(21rem,calc(100vw-6rem))] max-w-full space-y-4">
          <StepLabel view="domain" />
          <form onSubmit={submitDomain} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor={inputId} className="text-xs text-muted">
                Domain
              </Label>
              <Input
                id={inputId}
                value={domain}
                onChange={(event) => {
                  setDomain(event.target.value);
                  if (error) setError("");
                }}
                placeholder="acme.com"
                autoComplete="off"
                inputMode="url"
                invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                className="h-11"
              />
              {error ? (
                <p
                  id={errorId}
                  role="alert"
                  className="text-xs leading-5 text-danger"
                >
                  {error}
                </p>
              ) : (
                <p className="text-xs leading-5 text-faint">
                  {connectDomainCopy.domainHelp}
                </p>
              )}
            </div>
            <Button type="submit" className="min-h-11 w-full">
              Continue
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </form>
        </div>
      ),
    },
    {
      id: "dns",
      title: "Add DNS records",
      content: (
        <div className="w-[min(23rem,calc(100vw-6rem))] max-w-full space-y-4">
          <StepLabel view="dns" />
          <div className="rounded-xl border border-line bg-soft/60 px-3 py-2.5">
            <p className="text-[11px] uppercase tracking-[0.08em] text-faint">
              Domain
            </p>
            <p className="mt-0.5 text-sm font-medium text-foreground">
              {domain}
            </p>
          </div>

          <ul className="space-y-2">
            {dnsRecords.map((record) => (
              <li
                key={record.id}
                className="rounded-xl border border-line bg-background p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{record.type}</Badge>
                      <code className="font-mono text-xs text-foreground">
                        {record.host}
                      </code>
                    </div>
                    <p className="mt-1 text-[11px] leading-4 text-faint">
                      {record.purpose}
                    </p>
                  </div>
                  <CopyButton
                    variant="icon"
                    className="size-11 shrink-0"
                    value={record.value}
                    label={`Copy ${record.type} record value`}
                    copiedLabel="Copied"
                  />
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-soft px-2.5 py-1.5">
                  <code className="min-w-0 truncate font-mono text-xs text-foreground">
                    {record.value}
                  </code>
                  <span className="shrink-0 text-[11px] text-faint">
                    TTL {record.ttl}
                  </span>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="min-h-11 flex-1"
              onClick={() => setView("domain")}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back
            </Button>
            <Button
              className="min-h-11 flex-1"
              onClick={startVerification}
            >
              Verify connection
            </Button>
          </div>
        </div>
      ),
    },
    {
      id: "verifying",
      title: "Verifying DNS",
      content: (
        <div className="w-[min(21rem,calc(100vw-6rem))] max-w-full space-y-4">
          <StepLabel view="verifying" />
          <div className="rounded-xl border border-line bg-soft/60 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Globe className="size-4 text-muted" aria-hidden="true" />
              {domain}
            </div>
            <p className="mt-1 text-xs leading-5 text-muted">
              {connectDomainCopy.verifyingHelp}
            </p>
            <Progress
              value={progress}
              size="sm"
              className="mt-3"
              aria-label={`Verifying ${domain}`}
            />
            <p className="mt-2 font-mono text-[11px] tabular-nums text-faint">
              {progress}%
            </p>
          </div>
          <Button
            variant="outline"
            className="min-h-11 w-full"
            onClick={() => setView("dns")}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to records
          </Button>
        </div>
      ),
    },
    {
      id: "connected",
      title: "Domain connected",
      content: (
        <div className="w-[min(21rem,calc(100vw-6rem))] max-w-full space-y-4">
          <StepLabel view="connected" />
          <div className="rounded-xl border border-line bg-soft/60 p-4">
            <div className="flex items-start gap-3">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
                <Check className="size-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {domain || "acme.com"} is live
                </p>
                <p className="mt-1 text-xs leading-5 text-muted">
                  {connectDomainCopy.connectedHelp}
                </p>
              </div>
            </div>
            <p className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] text-faint">
              <span
                className="size-1.5 rounded-full bg-success"
                aria-hidden="true"
              />
              DNS verified · SSL issued
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="min-h-11 flex-1"
              onClick={() => setView("dns")}
            >
              View records
            </Button>
            <Button className="min-h-11 flex-1" onClick={resetFlow}>
              Connect another
            </Button>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="flex w-full max-w-[23rem] flex-col items-center gap-4">
      <MorphingPanel
        view={view}
        views={views}
        headingLevel={3}
        className="w-full"
      />
      <p className="text-center text-xs leading-5 text-faint">
        The panel measures each view and eases its width and height to the
        incoming step. Focus follows the new heading.
      </p>
    </div>
  );
}
