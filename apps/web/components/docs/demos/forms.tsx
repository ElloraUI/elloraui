"use client";
import * as React from "react";

import {
  Checkbox,
  Input,
  Label,
  Radio,
  Select,
  Switch,
  Textarea,
} from "@elloraui/ui";

import { AtSign, Search, User } from "lucide-react";

function Field(props: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className="grid w-full max-w-sm gap-3" {...props} />
  );
}

export function InputBasic() {
  return (
    <Field>
      <Label htmlFor="input-email">Email address</Label>
      <Input
        id="input-email"
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
      />
    </Field>
  );
}

export function InputSizes() {
  return (
    <Field>
      <Input size="sm" placeholder="Small" aria-label="Small input" />
      <Input placeholder="Medium" aria-label="Medium input" />
      <Input size="lg" placeholder="Large" aria-label="Large input" />
    </Field>
  );
}

export function InputIcons() {
  return (
    <Field>
      <Input
        placeholder="Search docs…"
        aria-label="Search"
        leadingIcon={<Search className="size-4" />}
      />
      <Input
        placeholder="your.name"
        aria-label="Username"
        leadingIcon={<User className="size-4" />}
        trailingIcon={<AtSign className="size-4" />}
        defaultValue="shivam"
      />
    </Field>
  );
}

export function InputInvalid() {
  return (
    <Field>
      <Label htmlFor="input-invalid">Coupon code</Label>
      <Input id="input-invalid" invalid placeholder="ENTER-PROMO" />
      <p className="text-[13px] leading-5 text-danger">
        That code has expired or never existed.
      </p>
    </Field>
  );
}

export function TextareaBasic() {
  return (
    <Field>
      <Label htmlFor="textarea-bio">Bio</Label>
      <Textarea
        id="textarea-bio"
        placeholder="Tell people what you build…"
      />
      <p className="text-xs text-faint">You can write up to 160 characters.</p>
    </Field>
  );
}

export function TextareaSizes() {
  return (
    <div className="grid w-full max-w-sm gap-3">
      <Textarea size="sm" minRows={3} placeholder="Small" aria-label="Small textarea" />
      <Textarea size="lg" minRows={5} placeholder="Large" aria-label="Large textarea" />
    </div>
  );
}

export function CheckboxBasic() {
  const [state, setState] = React.useState<"none" | "some" | "all">("none");

  return (
    <div className="grid w-full max-w-sm gap-2.5">
      <Checkbox
        checked={state === "all"}
        indeterminate={state === "some"}
        onChange={(event) => {
          setState(event.target.checked ? "all" : "none");
        }}
      >
        Notify me about everything
      </Checkbox>

      <div className="flex flex-col gap-2.5 pl-7">
        <Checkbox>Product updates</Checkbox>
        <Checkbox>Security alerts</Checkbox>
        <Checkbox>Weekly digest</Checkbox>
      </div>
    </div>
  );
}

export function CheckboxIndeterminate() {
  const [checked, setChecked] = React.useState(false);
  const [mixed, setMixed] = React.useState(true);

  return (
    <div className="flex items-center gap-4">
      <Checkbox
        checked={mixed && checked ? true : checked}
        indeterminate={mixed}
        onChange={(event) => {
          if (mixed) {
            setMixed(false);
            setChecked(event.target.checked);
          } else {
            setChecked(event.target.checked);
          }
        }}
      >
        Select row
      </Checkbox>
      <span className="text-sm text-faint">
        {mixed ? "Mixed selection" : checked ? "All selected" : "None selected"}
      </span>
    </div>
  );
}

function SizeCheckbox({
  size,
  children,
}: {
  size: "sm" | "md" | "lg";
  children: React.ReactNode;
}) {
  const [checked, setChecked] = React.useState(true);

  return (
    <Checkbox
      size={size}
      checked={checked}
      onChange={(event) => setChecked(event.target.checked)}
    >
      {children}
    </Checkbox>
  );
}

export function CheckboxSizes() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
      <SizeCheckbox size="sm">Small</SizeCheckbox>
      <SizeCheckbox size="md">Medium</SizeCheckbox>
      <SizeCheckbox size="lg">Large</SizeCheckbox>
    </div>
  );
}

export function RadioGroupDemo() {
  const [value, setValue] = React.useState("light");

  const options = [
    { value: "light", label: "Light", hint: "Default surfaces" },
    { value: "dark", label: "Dark", hint: "Inverted surfaces" },
    { value: "system", label: "System", hint: "Follow OS preference" },
  ];

  return (
    <div role="radiogroup" aria-label="Theme" className="grid w-full max-w-sm gap-2.5">
      {options.map((option) => (
        <label
          key={option.value}
          className="flex cursor-pointer items-center gap-3 rounded-lg border border-line bg-surface p-3.5 transition-colors has-[:checked]:border-foreground"
        >
          <Radio
            name="theme-demo"
            value={option.value}
            checked={value === option.value}
            onChange={(event) => setValue(event.target.value)}
            aria-label={option.label}
          />
          <span className="flex flex-col">
            <span className="text-sm font-medium text-foreground">{option.label}</span>
            <span className="text-[13px] text-faint">{option.hint}</span>
          </span>
        </label>
      ))}
    </div>
  );
}

export function RadioRowDemo() {
  const [value, setValue] = React.useState("a");

  return (
    <div
      role="radiogroup"
      aria-label="Options"
      className="flex flex-wrap items-center justify-center gap-4 sm:gap-6"
    >
      <Radio
        name="row-demo"
        value="a"
        checked={value === "a"}
        onChange={() => setValue("a")}
      >
        Option A
      </Radio>
      <Radio
        name="row-demo"
        value="b"
        checked={value === "b"}
        onChange={() => setValue("b")}
      >
        Option B
      </Radio>
      <Radio name="row-demo" value="c" disabled>
        Disabled
      </Radio>
    </div>
  );
}

export function SwitchDemo() {
  const [notifications, setNotifications] = React.useState(true);

  return (
    <div className="grid w-full max-w-sm gap-3">
      <div className="flex items-center justify-between rounded-lg border border-line bg-surface p-3.5">
        <div>
          <p className="text-sm font-medium text-foreground">Notifications</p>
          <p className="text-[13px] text-faint">Get notified about activity</p>
        </div>
        <Switch
          checked={notifications}
          onCheckedChange={setNotifications}
          aria-label="Toggle notifications"
        />
      </div>

      <div className="flex items-center justify-between rounded-lg border border-line bg-surface p-3.5">
        <div>
          <p className="text-sm font-medium text-foreground">Dark mode</p>
          <p className="text-[13px] text-faint">Prefer reduced brightness</p>
        </div>
        <Switch defaultChecked aria-label="Toggle dark mode" />
      </div>
    </div>
  );
}

export function SwitchSizes() {
  return (
    <div className="flex items-center gap-6">
      <Switch size="sm" defaultChecked aria-label="Small switch" />
      <Switch defaultChecked aria-label="Medium switch" />
      <Switch size="lg" defaultChecked aria-label="Large switch" />
    </div>
  );
}

export function SelectBasic() {
  return (
    <Field>
      <Label htmlFor="select-plan">Plan</Label>
      <Select id="select-plan" defaultValue="pro">
        <option value="free">Free — for side projects</option>
        <option value="pro">Pro — for teams</option>
        <option value="enterprise">Enterprise — for orgs</option>
      </Select>
    </Field>
  );
}

export function SelectSizes() {
  return (
    <div className="grid w-full max-w-sm gap-3">
      <Select size="sm" defaultValue="sm" aria-label="Small select">
        <option value="sm">Small</option>
        <option value="sm-2">Small two</option>
      </Select>
      <Select defaultValue="md" aria-label="Medium select">
        <option value="md">Medium</option>
        <option value="md-2">Medium two</option>
      </Select>
      <Select size="lg" defaultValue="lg" aria-label="Large select">
        <option value="lg">Large</option>
        <option value="lg-2">Large two</option>
      </Select>
    </div>
  );
}