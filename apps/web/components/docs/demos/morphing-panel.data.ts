export type ConnectDomainStepId = "domain" | "dns" | "verifying" | "connected";

export interface ConnectDomainStepFixture {
  id: ConnectDomainStepId;
  label: string;
}

export interface DnsRecordFixture {
  id: string;
  type: "A" | "TXT";
  host: string;
  value: string;
  ttl: string;
  purpose: string;
}

/** Step order for the Connect a domain demo. */
export const connectDomainSteps: ConnectDomainStepFixture[] = [
  { id: "domain", label: "Domain" },
  { id: "dns", label: "DNS records" },
  { id: "verifying", label: "Verifying" },
  { id: "connected", label: "Connected" },
];

/** DNS records the demo asks the visitor to add. */
export const dnsRecords: DnsRecordFixture[] = [
  {
    id: "root-a",
    type: "A",
    host: "@",
    value: "76.76.21.21",
    ttl: "Auto",
    purpose: "Routes the apex domain to Ellora Edge.",
  },
  {
    id: "txt-verify",
    type: "TXT",
    host: "_ellora",
    value: "verify=8c1f4a92d3",
    ttl: "Auto",
    purpose: "Proves you control the domain.",
  },
];

export const connectDomainCopy = {
  eyebrow: "Custom domains",
  domainHelp: "Enter the domain you want to serve. No protocol or path.",
  domainError: "Enter a domain like acme.com — no protocol or path.",
  verifyingHelp: "Checking the A and TXT records with your DNS provider…",
  connectedHelp: "SSL is issued and traffic is already routed through the edge.",
};
