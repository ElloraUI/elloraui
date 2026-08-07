"use client";
import * as React from "react";

import { cn } from "../lib/cn";
import { cva, type VariantProps } from "../lib/variants";

/**
 * Table — a plain, accessible `<table>` set composed the Ellora way.
 *
 * Rows show hover emphasis and a hairline divider; columns align via
 * `<thead>` cells. Wrap in `ScrollArea` for overflow, or use DataTable for
 * sorting, search, selection and pagination out of the box.
 */

const tableCellVars = cva("text-sm", {
  variants: {
    density: {
      comfortable: "px-4 py-3",
      compact: "px-3 py-2",
    },
  },
  defaultVariants: {
    density: "comfortable",
  },
});

export type TableDensity = NonNullable<
  VariantProps<typeof tableCellVars>["density"]
>;

const TableCtx = React.createContext<TableDensity>("comfortable");

export interface TableProps
  extends React.TableHTMLAttributes<HTMLTableElement> {
  density?: TableDensity;
}

export function Table({
  className,
  density = "comfortable",
  children,
  ...props
}: TableProps) {
  return (
    <TableCtx.Provider value={density}>
      <div className="scroll-area w-full overflow-x-auto">
        <table
          data-density={density}
          className={cn("w-full border-collapse text-left", className)}
          {...props}
        >
          {children}
        </table>
      </div>
    </TableCtx.Provider>
  );
}

export type TableHeaderProps =
  React.HTMLAttributes<HTMLTableSectionElement>;

export function TableHeader({ className, ...props }: TableHeaderProps) {
  return (
    <thead
      className={cn(
        "border-b border-line bg-soft/60 text-xs uppercase tracking-wide text-muted",
        className
      )}
      {...props}
    />
  );
}

export type TableBodyProps =
  React.HTMLAttributes<HTMLTableSectionElement>;

export function TableBody({ className, ...props }: TableBodyProps) {
  return (
    <tbody className={cn("[&>tr:last-child]:border-0", className)} {...props} />
  );
}

export type TableRowProps = React.HTMLAttributes<HTMLTableRowElement>;

export function TableRow({ className, ...props }: TableRowProps) {
  return (
    <tr
      className={cn(
        "border-b border-line transition-colors duration-fast hover:bg-soft",
        className
      )}
      {...props}
    />
  );
}

export type TableHeadProps =
  React.ThHTMLAttributes<HTMLTableCellElement>;

export function TableHead({ className, ...props }: TableHeadProps) {
  const density = React.useContext(TableCtx);
  return (
    <th
      scope="col"
      className={cn(
        tableCellVars({ density }),
        "font-semibold text-foreground",
        className
      )}
      {...props}
    />
  );
}

export type TableCellProps = React.TdHTMLAttributes<HTMLTableCellElement>;

export function TableCell({ className, ...props }: TableCellProps) {
  const density = React.useContext(TableCtx);
  return (
    <td
      className={cn(
        tableCellVars({ density }),
        "align-middle text-muted",
        className
      )}
      {...props}
    />
  );
}

export { tableCellVars };