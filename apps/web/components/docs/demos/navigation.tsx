"use client";
import * as React from "react";

import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
  BreadcrumbEllipsis,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Pagination,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarItem,
  MenubarSeparator,
  Button,
  IconButton,
} from "@elloraui/ui";

import {
  Home,
  Settings2,
  User,
  ChevronDown,
  LogOut,
  Copy,
  Trash2,
  Star,
  Plus,
  Sun,
  Download,
  Bell,
  SlidersHorizontal,
} from "lucide-react";

export function BreadcrumbBasic() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/docs">Docs</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/docs/components">Components</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export function BreadcrumbWithIcons() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/" className="inline-flex items-center gap-1.5">
            <Home className="size-3.5" />
            Home
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/docs/components">Components</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbPage>Icon Button</BreadcrumbPage>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export function BreadcrumbEllipsisDemo() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbEllipsis aria-label="More pages" />
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/docs">Docs</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbPage>Current page</BreadcrumbPage>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function Row(props: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3" {...props} />
  );
}

export function TabsDefault() {
  return (
    <Tabs defaultValue="account">
      <TabsList>
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="billing">Billing</TabsTrigger>
        <TabsTrigger value="team">Team</TabsTrigger>
      </TabsList>
      <TabsContent value="account">
        <div className="flex items-center gap-3 rounded-lg border border-line bg-surface p-4 text-sm text-muted">
          <User className="size-4" /> Account settings live here — profile,
          email and password.
        </div>
      </TabsContent>
      <TabsContent value="billing">
        <div className="flex items-center gap-3 rounded-lg border border-line bg-surface p-4 text-sm text-muted">
          <Bell className="size-4" /> Invoices, payment methods and plans.
        </div>
      </TabsContent>
      <TabsContent value="team">
        <div className="flex items-center gap-3 rounded-lg border border-line bg-surface p-4 text-sm text-muted">
          <SlidersHorizontal className="size-4" /> Add and manage teammates.
        </div>
      </TabsContent>
    </Tabs>
  );
}

export function TabsPills() {
  const [tab, setTab] = React.useState("notes");
  return (
    <Tabs value={tab} onValueChange={setTab}>
      <TabsList variant="pills">
        <TabsTrigger value="notes">Notes</TabsTrigger>
        <TabsTrigger value="reminders">Reminders</TabsTrigger>
        <TabsTrigger value="archive">Archive</TabsTrigger>
      </TabsList>
      <TabsContent value="notes">Quick thoughts and links.</TabsContent>
      <TabsContent value="reminders">Follow-ups, scheduled.</TabsContent>
      <TabsContent value="archive">Everything you tuck away.</TabsContent>
    </Tabs>
  );
}

export function PaginationBasic() {
  return (
    <div className="flex flex-col items-center gap-6">
      <Pagination pageCount={7} />
      <Pagination page={3} pageCount={7} />
    </div>
  );
}

export function PaginationControlled() {
  const [page, setPage] = React.useState(1);
  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm text-muted">
        Page{" "}
        <span className="font-medium text-foreground">
          {String(page).padStart(2, "0")}
        </span>{" "}
        of 12
      </p>
      <Pagination page={page} pageCount={12} onPageChange={setPage} />
    </div>
  );
}

export function DropdownMenuBasic() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          Account
          <ChevronDown className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Signed in as you@ellora.dev</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => alert("Profile")}>Profile</DropdownMenuItem>
        <DropdownMenuItem>
          <Settings2 className="size-4" /> Settings
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Sun className="size-4" /> Appearance
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="danger">
          <LogOut className="size-4" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function DropdownMenuIcons() {
  return (
    <Row>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton aria-label="Row actions">
            <Star className="size-4" />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center">
          <DropdownMenuItem>
            <Copy className="size-4" /> Duplicate
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Plus className="size-4" /> Add to
          </DropdownMenuItem>
          <DropdownMenuItem variant="danger">
            <Trash2 className="size-4" /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">
            Actions
            <ChevronDown className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>
            <Download className="size-4" /> Export
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Bell className="size-4" /> Notify
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => alert("Danger pressed")} variant="danger">
            <Trash2 className="size-4" /> Remove all
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </Row>
  );
}

export function MenubarBasic() {
  return (
    <Menubar>
      <MenubarMenu value="file">
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>New file</MenubarItem>
          <MenubarItem>Open…</MenubarItem>
          <MenubarSeparator />
          <MenubarItem variant="danger">Exit</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu value="edit">
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Undo</MenubarItem>
          <MenubarItem>Redo</MenubarItem>
          <MenubarSeparator />
          <MenubarItem>Find</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu value="view">
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Zoom in</MenubarItem>
          <MenubarItem>Zoom out</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}