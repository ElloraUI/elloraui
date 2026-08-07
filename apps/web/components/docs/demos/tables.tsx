"use client";
import * as React from "react";

import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  DataTable,
  type DataTableColumn,
  Badge,
  IconButton,
} from "@elloraui/ui";

import { MoreHorizontal, ArrowUpRight } from "lucide-react";

interface Project {
  id: string;
  name: string;
  status: "Active" | "Paused" | "Draft";
  storage: number;
  members: number;
  role: string;
}

export function TableBasic() {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>Project</TableHead>
          <TableHead>Status</TableHead>
          <TableHead align="right">Storage</TableHead>
          <TableHead align="right">Members</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell className="font-medium text-foreground">Aurora</TableCell>
          <TableCell>
            <Badge variant="soft">Active</Badge>
          </TableCell>
          <TableCell className="text-right">8.2 GB</TableCell>
          <TableCell className="text-right">12</TableCell>
        </TableRow>
        <TableRow>
          <TableCell className="font-medium text-foreground">Meridian</TableCell>
          <TableCell>
            <Badge variant="outline">Paused</Badge>
          </TableCell>
          <TableCell className="text-right">3.1 GB</TableCell>
          <TableCell className="text-right">7</TableCell>
        </TableRow>
        <TableRow>
          <TableCell className="font-medium text-foreground">Halcyon</TableCell>
          <TableCell>
            <Badge variant="neutral">Draft</Badge>
          </TableCell>
          <TableCell className="text-right">0.4 GB</TableCell>
          <TableCell className="text-right">2</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

export function TableDensity() {
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wide text-faint">
          Compact
        </p>
        <Table density="compact">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Key</TableHead>
              <TableHead>Value</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-medium text-foreground">latency_p95</TableCell>
              <TableCell>42 ms</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium text-foreground">errors</TableCell>
              <TableCell>0</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

const projects: Project[] = [
  { id: "aurora", name: "Aurora", status: "Active", storage: 8.2, members: 12, role: "Owner" },
  { id: "meridian", name: "Meridian", status: "Paused", storage: 3.1, members: 7, role: "Editor" },
  { id: "halcyon", name: "Halcyon", status: "Draft", storage: 0.4, members: 2, role: "Viewer" },
  { id: "nova", name: "Nova", status: "Active", storage: 1.9, members: 5, role: "Editor" },
  { id: "quasar", name: "Quasar", status: "Active", storage: 5.6, members: 9, role: "Viewer" },
  { id: "orion", name: "Orion", status: "Draft", storage: 0.1, members: 1, role: "Owner" },
  { id: "pulsar", name: "Pulsar", status: "Paused", storage: 2.4, members: 4, role: "Editor" },
  { id: "vega", name: "Vega", status: "Active", storage: 12.7, members: 21, role: "Owner" },
];

const statusTone: Record<Project["status"], "soft" | "outline" | "neutral"> = {
  Active: "soft",
  Paused: "outline",
  Draft: "neutral",
};

const projectColumns: DataTableColumn<Project>[] = [
  {
    id: "name",
    header: "Project",
    sortValue: (row) => row.name,
    cell: (row) => (
      <span className="font-medium text-foreground">{row.name}</span>
    ),
  },
  {
    id: "status",
    header: "Status",
    sortable: true,
    sortValue: (row) => row.status,
    cell: (row) => <Badge variant={statusTone[row.status]}>{row.status}</Badge>,
  },
  {
    id: "storage",
    header: "Storage",
    align: "right",
    sortable: true,
    sortValue: (row) => row.storage,
    cell: (row) => `${row.storage.toFixed(1)} GB`,
  },
  {
    id: "members",
    header: "Members",
    align: "right",
    sortable: true,
    sortValue: (row) => row.members,
    cell: (row) => String(row.members),
  },
  {
    id: "actions",
    header: "",
    align: "right",
    cell: () => (
      <IconButton aria-label="Row actions" size="sm">
        <MoreHorizontal className="size-4" />
      </IconButton>
    ),
  },
];

export function DataTableBasic() {
  return (
    <DataTable
      columns={projectColumns}
      data={projects}
      searchable
      sortable
      pageable
      pageSize={5}
    />
  );
}

export function DataTableSelection() {
  const [selected, setSelected] = React.useState<string[]>(["aurora"]);

  return (
    <DataTable
      columns={projectColumns.slice(0, 4)}
      data={projects.slice(0, 6)}
      selectable
      selected={selected}
      onSelectionChange={setSelected}
    />
  );
}

export function DataTableEmpty() {
  return (
    <DataTable
      columns={projectColumns.slice(0, 4)}
      data={[]}
      emptyState={
        <div className="flex flex-col items-center gap-2">
          <ArrowUpRight className="size-5 text-faint" />
          <p className="text-sm text-muted">No projects match right now.</p>
        </div>
      }
    />
  );
}